import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    return (
        <li className="rounded-lg bg-white p-4 shadow">
            <h3 className="text-lg font-semibold">{fabric.name}</h3>
            <p>{formatPrice(fabric.price)}</p>
            <span className="text-sm text-gray-600">{fabric.status}</span>
            {!fabric.inStock && (
                <span className="ml-2 rounded bg-red-100 px-2 py-1 text-sm text-red-800">Sold out</span>
            )}
            <div className="mt-3 flex justify-between">
                <button
                    className="rounded bg-green-700 px-3 py-1 text-white disabled:bg-gray-400"
                    disabled={!fabric.inStock}
                    onClick={() => onAdd(fabric)}
                >
                    Add to basket
                </button>
                <button aria-label={"Delete " + fabric.name} onClick={() => onDelete(fabric)}>
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fabric, setFabric] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const data = await api.getFabric();
                setFabric(data);
            } catch (err) {
                setError("Could not load fabrics");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [api]);

    function addToBasket(item) {
        setBasket((current) => {
            const alreadyThere = current.some((line) => line.fabric._id === item._id);
            if (!alreadyThere) return [...current, { fabric: item, yards: 1 }];
            return current.map((line) =>
                line.fabric._id === item._id ? { ...line, yards: line.yards + 1 } : line
            );
        });
    }

    async function addFabric(event) {
        event.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) return;

        try {
            const created = await api.addFabric({ name: trimmedName, price: Number(price) });
            setFabric((current) => [created, ...current]);
            setName("");
            setPrice("");
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteFabric(item) {
        try {
            await api.removeFabric(item._id);
            setFabric((current) => current.filter((f) => f._id !== item._id));
            setBasket((current) => current.filter((line) => line.fabric._id !== item._id));
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }

    const visible = filterFabric(fabric, search);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Kumasi Fabric Market</h1>

            <form onSubmit={addFabric} className="flex flex-wrap items-center gap-2">
                <label htmlFor="fabric-name">Fabric name</label>
                <input
                    id="fabric-name"
                    className="rounded border p-2"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <label htmlFor="fabric-price">Price</label>
                <input
                    id="fabric-price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="rounded border p-2"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                />
                <button type="submit" className="rounded bg-green-700 px-3 py-2 text-white">Add fabric</button>
            </form>

            <div className="flex items-center gap-2">
                <label htmlFor="search">Search fabrics</label>
                <input
                    id="search"
                    className="rounded border p-2"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {error && <p role="alert" className="text-red-700">{error}</p>}
            {loading && <p>Loading...</p>}
            {fabric.length > 0 && visible.length === 0 && <p>No fabrics match your search.</p>}

            <ul id="fabric" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visible.map((item) => (
                    <FabricCard key={item._id} fabric={item} onAdd={addToBasket} onDelete={deleteFabric} />
                ))}
            </ul>

            <section id="basket" className="rounded-lg bg-white p-4 shadow">
                <h2 className="text-xl font-semibold">Your basket</h2>
                {basket.length === 0 && <p>Your basket is empty.</p>}
                <ul>
                    {basket.map((line) => (
                        <li key={line.fabric._id}>{line.fabric.name} x {line.yards} yd</li>
                    ))}
                </ul>
                <p className="font-semibold">Total: {formatPrice(basketTotal(basket))}</p>
                <button className="mt-2 rounded border px-3 py-1" onClick={() => setBasket([])}>
                    Clear basket
                </button>
            </section>
        </div>
    );
}
