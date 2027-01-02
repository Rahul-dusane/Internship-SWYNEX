import express from "express";
import itemsRouter from "./items.routes.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.use((err, req, res, next) => {
    if(err instanceof SyntaxError && err.status === 400 && "body" in err){
        return res.status(400).json({error: "Inavlid JSON payload."});
    }
    next(err);
});

app.use("/items", itemsRouter);

app.use((req, res) => {
    return res.status(404).json({error: `Route ${req.method} ${req.originalUrl} not found.`});
});

app.use((err, req, res, next) => {
    console.error(err);
    return res.status(500).json({error: "Internal server error ."});
});

app.listen(PORT, () => {
    console.log(`Inventory API running at hhtp://localhost: ${PORT}`);
});