import { Router } from "express";
import { 
    loadItems, 
    saveItems, 
    parseId, 
    createItemsSchema, 
    updateItemSchema, 
    querySchema, 
    formateZodErrors 
} from "./utils/inventory.js";

const router = Router();

// GET /items - optional filter: sku, role, low_stock  
router.get("/", (req,res) => {
    const parsed = querySchema.safeParse(req.query);
    if(!parsed.success){
        return res.status(400).json({
            error: "Invalid query parameters .",
            details: formateZodErrors(parsed.error),
        });
    }
    
    const { sku, role, low_stock } = parsed.data;
    let items = loadItems();

    if(sku !== undefined){
        items = items.filter((item) => item.sku === sku);
    }
    
    if(role !== undefined){
        items = items.filter((item) => item.role === role);
    }

    if(low_stock !== undefined){
        const wantLow = low_stock === "true";
        items = items.filter((item) => (item.quantity < item.reorder_level) === wantLow);
    }

    return res.status(200).json({count: items.length, data: items});
});

// GET /items/:id
router.get("/:id", (req, res) => {
    const id = parseId(req.params.id);

    if(id === null){
        return res.status(400).json({error: "Invalid id. Must be a positive integer ."});
    }

    const item = loadItems().find((entry) => entry.id === id);
    if(!item){
        return res.status(404).json({error: `Item with id ${id} not found .`});
    }

    return res.status(200).json({ data: item });
});

// POST /items
router.post("/", (req, res) => {
    const parsed = createItemsSchema.safeParse(req.body);
    if(!parsed.success){
        return res.status(400).json({
            error: "Validation failed .",
            details: formateZodErrors(parsed.error),
        });
    }

    const items = loadItems();
    const nextId = items.length > 0 ? Math.max(...items.map((item) => item.id)) + 1 : 1;

    const newItem = {id: nextId, ...parsed.data};
    items.push(newItem);
    saveItems(items);

    return res.status(201).json({data:newItem});
});

// PATCH /items/:id
router.patch("/:id", (req, res) => {
    const id = parseId(req.params.id);
    if(id === null){
        return res.status(400).json({error: "Invalid id. Must be a positive innteger ."});
    }

    const parsed = updateItemSchema.safeParse(req.body);
    if(!parsed.success){
        return res.status(400).json({
            error: "Validation failed.",
            details: formateZodErrors(parsed.error),
        });
    }

    const items = loadItems();
    const index = items.findIndex((entry) => entry.id === id);
    if(index === -1){
        return res.status(404).json({error: `Item with id ${id} not found .`});
    }

    const update = {...items[index], ...parsed.data};
    items[index] = update;
    saveItems(items);

    return res.status(200).json({data: update});
});

export default router;