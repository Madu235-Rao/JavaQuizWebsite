
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import java.io.*;
import java.net.*;
import java.nio.file.*;
import java.util.*;

public class Main {

    static String[] correctAnswers = {
    "B", "C", "A", "D", "B",
    "B", "C", "A", "D", "B"
};

    public static void main(String[] args) throws Exception {

        int port = Integer.parseInt(
    System.getenv().getOrDefault("PORT", "8080")
);

HttpServer server = HttpServer.create(
    new InetSocketAddress(port), 0
);

        // Handle quiz score calculation
        server.createContext("/submit", exchange -> {

            if (!exchange.getRequestMethod().equals("POST")) {
                exchange.sendResponseHeaders(405, -1);
                return;
            }

            String body = new String(
                exchange.getRequestBody().readAllBytes()
            );

            Map<String, String> data = new HashMap<>();

            for (String item : body.split("&")) {
                String[] pair = item.split("=", 2);
                if (pair.length == 2) {
                    data.put(
                        URLDecoder.decode(pair[0], "UTF-8"),
                        URLDecoder.decode(pair[1], "UTF-8")
                    );
                }
            }

            String[] answers = data.getOrDefault(
                "answers", ""
            ).split(",", -1);

            int score = 0;
            StringBuilder details = new StringBuilder();

            for (int i = 0; i < correctAnswers.length; i++) {
                boolean correct =
                    i < answers.length &&
                    correctAnswers[i].equalsIgnoreCase(
                        answers[i]
                    );

                if (correct) {
                    score++;
                }

                if (i > 0) details.append(",");
                details.append(correct);
            }

            String response = "{\"score\":" + score +
    ",\"total\":" + correctAnswers.length + ",\"details\":[" +
    details + "]}";

            exchange.getResponseHeaders().set(
                "Content-Type", "application/json"
            );

            byte[] result = response.getBytes("UTF-8");

            exchange.sendResponseHeaders(200, result.length);

            try (OutputStream os = exchange.getResponseBody()) {
                os.write(result);
            }
        });

        // Display website files
        server.createContext("/", exchange -> {

            String path = exchange.getRequestURI().getPath();

            if (path.equals("/")) {
                path = "/index.html";
            }

            Path root = Paths.get(".").toRealPath();
            Path file = root.resolve(path.substring(1)).normalize();

            if (!file.startsWith(root) ||
                !Files.isRegularFile(file)) {

                exchange.sendResponseHeaders(404, -1);
                exchange.close();
                return;
            }

            String type = "text/plain";

            if (path.endsWith(".html")) {
                type = "text/html";
            } else if (path.endsWith(".css")) {
                type = "text/css";
            } else if (path.endsWith(".js")) {
                type = "application/javascript";
            }

            exchange.getResponseHeaders().set(
                "Content-Type", type + "; charset=UTF-8"
            );

            byte[] content = Files.readAllBytes(file);

            exchange.sendResponseHeaders(200, content.length);

            try (OutputStream os = exchange.getResponseBody()) {
                os.write(content);
            }
        });

        server.start();

        System.out.println("Java Quiz Website Started!");
        System.out.println("Open http://localhost:8080");
    }
}
