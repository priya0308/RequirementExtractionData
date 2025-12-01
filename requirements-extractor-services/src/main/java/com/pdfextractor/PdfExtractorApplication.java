package com.pdfextractor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main Spring Boot entry point for the PDF to Excel Extractor application.
 *
 * Follows service-based design:
 * - Starts the Spring context
 * - Scans for @Service and @RestController classes under com.pdfextractor
 * - Does NOT contain any static or business logic
 */
@SpringBootApplication(scanBasePackages = "com.pdfextractor")
public class PdfExtractorApplication {

    public static void main(String[] args) {
        // ✅ Start Spring Boot application context
        SpringApplication.run(PdfExtractorApplication.class, args);

        // ⚙️ No logic here — services handle all processing
        // Example: The ExtractController calls QuickExtractorService internally.
    }
}
