import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

let memoryServer: MongoMemoryServer | undefined;
let register: typeof import("@/app/api/user/register/route").POST;
let login: typeof import("@/app/api/user/login/route").POST;
let listTransactions: typeof import("@/app/api/transaction/route").GET;
let createTransaction: typeof import("@/app/api/transaction/route").POST;
let getTransaction: typeof import("@/app/api/transaction/[id]/route").GET;
let updateTransaction: typeof import("@/app/api/transaction/[id]/route").PATCH;
let deleteTransaction: typeof import("@/app/api/transaction/[id]/route").DELETE;

const request = (
  path: string,
  method: string,
  body?: Record<string, unknown>,
  token?: string,
) =>
  new NextRequest(`http://localhost${path}`, {
    method,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

const registerUser = async () => {
  const response = await register(
    request("/api/user/register", "POST", {
      username: "integration_user",
      email: "integration@example.test",
      password: "IntegrationPassword123!",
      confirmationPassword: "IntegrationPassword123!",
    }),
  );

  return {
    response,
    body: await response.json(),
  };
};

beforeAll(async () => {
  process.env.JWT_SECRET = "integration-test-only-jwt-secret";

  if (process.env.TEST_MONGODB_URL) {
    process.env.MONGODB_URL = process.env.TEST_MONGODB_URL;
  } else {
    memoryServer = await MongoMemoryServer.create();
    process.env.MONGODB_URL = memoryServer.getUri("expenses_test");
  }

  ({ POST: register } = await import("@/app/api/user/register/route"));
  ({ POST: login } = await import("@/app/api/user/login/route"));
  ({ GET: listTransactions, POST: createTransaction } =
    await import("@/app/api/transaction/route"));
  ({
    GET: getTransaction,
    PATCH: updateTransaction,
    DELETE: deleteTransaction,
  } = await import("@/app/api/transaction/[id]/route"));
});

beforeEach(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URL as string);
  }

  const collections = await mongoose.connection.db?.collections();
  await Promise.all(
    (collections ?? []).map((collection) => collection.deleteMany({})),
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  await memoryServer?.stop();
});

describe("user API", () => {
  it("registers a user without returning the password hash", async () => {
    const { response, body } = await registerUser();

    expect(response.status).toBe(200);
    expect(body.token).toEqual(expect.any(String));
    expect(body.user.email).toBe("integration@example.test");
    expect(body.user).not.toHaveProperty("password");
  });

  it("logs in without returning the password hash", async () => {
    await registerUser();
    const response = await login(
      request("/api/user/login", "POST", {
        email: "integration@example.test",
        password: "IntegrationPassword123!",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.token).toEqual(expect.any(String));
    expect(body.user).not.toHaveProperty("password");
  });
});

describe("transaction API", () => {
  it("creates, lists, reads, updates, and deletes a user's transaction", async () => {
    const { body: registration } = await registerUser();
    const token = registration.token as string;

    const createResponse = await createTransaction(
      request(
        "/api/transaction",
        "POST",
        {
          name: "Integration groceries",
          amount: -48.5,
          startDate: "2026-07-20T00:00:00.000Z",
        },
        token,
      ),
    );
    const created = await createResponse.json();

    expect(createResponse.status).toBe(200);
    expect(created.name).toBe("Integration groceries");

    const listResponse = await listTransactions(
      request("/api/transaction", "GET", undefined, token),
    );
    const listed = await listResponse.json();
    expect(listed).toHaveLength(1);

    const context = { params: Promise.resolve({ id: created._id as string }) };
    const getResponse = await getTransaction(
      request(`/api/transaction/${created._id}`, "GET", undefined, token),
      context,
    );
    expect((await getResponse.json())._id).toBe(created._id);

    const updateResponse = await updateTransaction(
      request(
        `/api/transaction/${created._id}`,
        "PATCH",
        {
          name: "Updated groceries",
          amount: -52,
          startDate: "2026-07-21T00:00:00.000Z",
        },
        token,
      ),
      context,
    );
    expect((await updateResponse.json()).name).toBe("Updated groceries");

    const deleteResponse = await deleteTransaction(
      request(`/api/transaction/${created._id}`, "DELETE", undefined, token),
      context,
    );
    expect(await deleteResponse.json()).toMatchObject({
      deleted: true,
    });

    const finalListResponse = await listTransactions(
      request("/api/transaction", "GET", undefined, token),
    );
    expect(await finalListResponse.json()).toEqual([]);
  });
});
