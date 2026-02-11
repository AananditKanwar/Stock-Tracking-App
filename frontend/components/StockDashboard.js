"use client";

import { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Activity, Clock } from 'lucide-react';

export default function StockDashboard() {
    const [symbol, setSymbol] = useState('');
    const [quote, setQuote] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchStockData = async (e) => {
        e.preventDefault();
        if (!symbol) return;

        setLoading(true);
        setError('');
        setQuote(null);


        try {
            const quoteRes = await fetch(`http://localhost:8080/api/stocks/${symbol}`);
            if (!quoteRes.ok) {
                let errorMessage = 'Failed to fetch quote';
                try {
                    const errorData = await quoteRes.json();
                    errorMessage = errorData.message || errorData.error || errorMessage;
                } catch (e) {
                    // unexpected error format
                }
                throw new Error(errorMessage);
            }
            const quoteData = await quoteRes.json();
            setQuote(quoteData);


        } catch (err) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
                    Stock Tracker
                </h1>
                <p className="text-gray-400">Real-time market data at your fingertips</p>
            </div>

            {/* Search Bar */}
            <form onSubmit={fetchStockData} className="relative max-w-lg mx-auto">
                <div className="relative">
                    <input
                        type="text"
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                        placeholder="Enter stock symbol (e.g., AAPL, IBM)"
                        className="w-full px-5 py-3 pl-12 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                    />
                    <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="absolute right-2 top-2 px-4 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm font-medium"
                >
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </form>

            {/* Error Message */}
            {error && (
                <div className="p-4 bg-red-900/20 text-red-400 rounded-xl border border-red-900/50 flex items-center justify-center space-x-2">
                    <Activity className="w-5 h-5" />
                    <span>{error}</span>
                </div>
            )}

            {/* Quote Display */}
            {quote && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="col-span-1 md:col-span-3 bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-800">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-bold text-white">{symbol}</h2>
                                <p className="text-gray-400 text-sm">{new Date().toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold text-white">${quote.close.toFixed(2)}</div>
                                <div className={`flex items-center justify-end space-x-1 text-sm font-medium ${quote.close > quote.open ? 'text-green-400' : 'text-red-400'
                                    }`}>
                                    {quote.close > quote.open ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                    <span>{((quote.close - quote.open) / quote.open * 100).toFixed(2)}%</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                            <div className="p-3 bg-gray-800 rounded-lg">
                                <div className="text-xs text-gray-400 uppercase font-semibold">Open</div>
                                <div className="text-lg font-medium text-white">${quote.open.toFixed(2)}</div>
                            </div>
                            <div className="p-3 bg-gray-800 rounded-lg">
                                <div className="text-xs text-gray-400 uppercase font-semibold">High</div>
                                <div className="text-lg font-medium text-white">${quote.high.toFixed(2)}</div>
                            </div>
                            <div className="p-3 bg-gray-800 rounded-lg">
                                <div className="text-xs text-gray-400 uppercase font-semibold">Low</div>
                                <div className="text-lg font-medium text-white">${quote.low.toFixed(2)}</div>
                            </div>
                            <div className="p-3 bg-gray-800 rounded-lg">
                                <div className="text-xs text-gray-400 uppercase font-semibold">Volume</div>
                                <div className="text-lg font-medium text-white">{quote.volume.toLocaleString()}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}


        </div>
    );
}
