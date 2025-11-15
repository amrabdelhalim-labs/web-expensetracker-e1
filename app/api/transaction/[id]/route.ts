/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import connectDB from "@/app/libs/connectDB";
import Transaction from "@/app/models/Transaction";
import isAuthenticated from "@/app/libs/isAuthenticated";

interface Params {
    id: string;
};

interface Body {
    amount: number;
    name: string;
    startDate: Date;
};

export async function GET(
    request: NextRequest,
    context: { params: Promise<Params> }
) {
    try {
        await connectDB();
        const { id } = await context.params;
        const userId = await isAuthenticated(request);
        if (!userId) {
            return NextResponse.json({ message: "You are not authenticated" }, { status: 401 });
        }
        const transaction = await Transaction.findOne({ _id: id, userId });
        
        return NextResponse.json(transaction);
    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    };
};

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<Params> }
) {
    try {
        await connectDB();
        const { name, amount, startDate }: Body = await request.json();

        const { id } = await context.params;
        const userId = await isAuthenticated(request);
        if (!userId) {
            return NextResponse.json({ message: "You are not authenticated" }, { status: 401 });
        }
        const transaction = await Transaction.findOneAndUpdate(
            { _id: id, userId },
            { name, amount, startDate },
            { new: true }
        );

        return NextResponse.json(transaction);
    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    };
};

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<Params> }
) {
    try {
        await connectDB();
        const { id } = await context.params;
        const userId = await isAuthenticated(request);
        if (!userId) {
            return NextResponse.json({ message: "You are not authenticated" }, { status: 401 });
        }
        const deleted = await Transaction.findOneAndDelete({ _id: id, userId });

        return NextResponse.json({
            message: "Deleted transaction successfully",
            deleted: Boolean(deleted),
        });
    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    };
};