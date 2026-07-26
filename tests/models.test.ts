import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import Transaction from "@/app/models/Transaction";
import User from "@/app/models/User";

describe("User schema", () => {
  it("requires username, email, and password", () => {
    const error = new User().validateSync();

    expect(error?.errors.username).toBeDefined();
    expect(error?.errors.email).toBeDefined();
    expect(error?.errors.password).toBeDefined();
  });

  it("validates email format", () => {
    const error = new User({
      username: "schema_test",
      email: "not-an-email",
      password: "long-enough-password",
    }).validateSync();

    expect(error?.errors.email).toBeDefined();
  });

  it("requires passwords to contain at least eight characters", () => {
    const error = new User({
      username: "schema_test",
      email: "schema@example.test",
      password: "short",
    }).validateSync();

    expect(error?.errors.password).toBeDefined();
  });
});

describe("Transaction schema", () => {
  it("requires amount, name, and userId", () => {
    const error = new Transaction().validateSync();

    expect(error?.errors.amount).toBeDefined();
    expect(error?.errors.name).toBeDefined();
    expect(error?.errors.userId).toBeDefined();
  });

  it("defaults startDate to a Date", () => {
    const transaction = new Transaction({
      amount: 42,
      name: "Schema test",
      userId: new mongoose.Types.ObjectId(),
    });

    expect(transaction.startDate).toBeInstanceOf(Date);
  });

  it("defines an ascending userId index", () => {
    const indexes = Transaction.schema.indexes();

    expect(indexes).toContainEqual([
      { userId: 1 },
      expect.objectContaining({ background: true }),
    ]);
  });
});
