import fs from "fs";
import path from "path";
import { z } from "zod";

const dataPath = path.join(import.meta.dirname, "..", "working", "inventory-data.json");

export const ALLOWED_ROLES = ["owner", "requester", "agent"];
export const ALLOWED_FIELDS = ["sku", "name", "quantity", "reorder_level", "role"];

// Base Schema matching .
const baseItemSchema = z.object({
    sku: z.string().trim().min(1, "'sku' cannot be empty ."),
    name: z.string().trim().min(1, "'name' cannot be empty."),
    quantity: z.number().int("'quantity' must be an integer.").min(0, "'quantity' must be  >= 0."),
    reorder_level: z.number().int("'reorder_level' must be an integer .").min(0, "'reorder_level' must ve >= 0."),
    role: z.enum(ALLOWED_ROLES),
});

// POST: all 5 fields required, rejects unknown/ read-only fields (like id) .
export const createItemsSchema = baseItemSchema.strict();

// PATCH: any subset of fields allowed, rejects empty body, null and unknown fields .
export const updateItemSchema = baseItemSchema.partial().strict().refine((data) => Object.keys(data).length > 0, {
    message:"Request body cannot be empty. Provide at least one field to update .",
});

// GET query params validation 
export const querySchema = z.object({
    sku: z.string().trim().min(1).optional(),
    role: z.enum(ALLOWED_ROLES).optional(),
    low_stock: z.enum(["true", "false"]).optional(),
}).strict();

// Return the zod errors into array format . 
export function formateZodErrors(error){
    return error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join(".") : "body",
        message: issue.message,
    }));
}

export function loadItems() {
    const row = fs.readFileSync(dataPath, "utf-8");
    return JSON.parse(row);
}

export function saveItems(items) {
    fs.writeFileSync(dataPath, JSON.stringify(items, null, 2), "utf-8");
}

export function parseId(rawId) {
    if (!/^\d+$/.test(rawId)) {
        return null;
    } else {
        const id = Number(rawId);
        return id >= 1 ? id : null;
    }
}
