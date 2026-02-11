package com.stocktracker.service;

import com.stocktracker.models.StockData;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.json.JSONObject;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.LinkedList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class StockService {
    private static final String API_KEY = "KV38II1661IAMO23";
    private final OkHttpClient client = new OkHttpClient();
    private static final int MAX_CALLS_PER_MINUTE = 5;
    private final LinkedList<Long> callTimestamps = new LinkedList<>();

    // Real-time quote endpoint
    public StockData getGlobalQuote(String symbol) throws IOException {
        checkRateLimit();
        String url = String.format(
                "https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=%s&apikey=%s",
                symbol, API_KEY);

        Request request = new Request.Builder().url(url).build();
        try (Response response = client.newCall(request).execute()) {
            validateResponse(response);
            JSONObject json = new JSONObject(response.body().string());

            if (!json.has("Global Quote")) {
                throw new IOException("Invalid API response format");
            }

            JSONObject quote = json.getJSONObject("Global Quote");
            return parseQuote(quote);
        }
    }

    // Rate limiting control methods
    public synchronized boolean isRateLimited() {
        purgeOldTimestamps();
        return callTimestamps.size() >= MAX_CALLS_PER_MINUTE;
    }

    public synchronized void startRateLimitTimer() {
        callTimestamps.add(System.currentTimeMillis());
    }

    private void checkRateLimit() throws IOException {
        if (isRateLimited()) {
            throw new IOException("API rate limit exceeded (5 calls/minute). Please wait.");
        }
        startRateLimitTimer();
    }

    private void purgeOldTimestamps() {
        long cutoff = System.currentTimeMillis() - 60_000;
        callTimestamps.removeIf(ts -> ts < cutoff);
    }

    private void validateResponse(Response response) throws IOException {
        if (!response.isSuccessful()) {
            throw new IOException("HTTP Error: " + response.code());
        }
    }

    private void checkForApiErrors(JSONObject json) throws IOException {
        if (json.has("Note")) {
            throw new IOException("API Rate Limit: " + json.getString("Note"));
        }
        if (json.has("Error Message")) {
            throw new RuntimeException("API Error: " + json.getString("Error Message"));
        }
        if (json.has("Information")) {
            throw new IOException("API Rate Limit: " + json.getString("Information"));
        }
    }

    private StockData parseQuote(JSONObject quote) {
        String[] requiredFields = {
                "02. open", "03. high", "04. low",
                "05. price", "06. volume"
        };

        for (String field : requiredFields) {
            if (!quote.has(field)) {
                throw new RuntimeException("Missing required field: " + field);
            }
        }

        return new StockData(
                LocalDateTime.now(),
                quote.getDouble("02. open"),
                quote.getDouble("03. high"),
                quote.getDouble("04. low"),
                quote.getDouble("05. price"),
                quote.getLong("06. volume"));
    }
}
