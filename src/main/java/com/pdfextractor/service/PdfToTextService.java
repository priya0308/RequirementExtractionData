// File: PdfToTextService.java
package com.pdfextractor.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class PdfToTextService {

    private static final Pattern HEADER_PATTERN =
            Pattern.compile("^\\s*\\d+(?:\\.\\d+)*\\s+.*$");

    private static final Pattern SUBPOINT_PATTERN =
            Pattern.compile("^\\s*[a-zA-Z0-9]\\)\\s+.*");

    private static final String REQUIREMENT_DASH_REGEX = "^\\s*[—–\\-].*";

    public String extractTextWithHeadings(File pdfFile) throws IOException {
        if (pdfFile == null || !pdfFile.exists()) {
            throw new FileNotFoundException("PDF file not found: " + pdfFile);
        }

        try (PDDocument document = PDDocument.load(pdfFile)) {
            PDFTextStripper pdfStripper = new PDFTextStripper();
            String rawText = pdfStripper.getText(document);

            StringBuilder processedText = new StringBuilder();
            String[] lines = rawText.split("\\r?\\n");

            boolean inSubpoints = false;

            for (String rawLine : lines) {
                String line = clean(rawLine);
                if (line.isEmpty()) {
                    processedText.append("\n");
                    inSubpoints = false;
                    continue;
                }

                if (line.equalsIgnoreCase("Annex") || line.equalsIgnoreCase("Annex A")) break;

                if (isIsolatedISOReference(line)) continue;
                if (!isValidLine(line)) continue;

                // Dash requirements
                if (line.matches(REQUIREMENT_DASH_REGEX)) {
                    processedText.append(line).append("\n");
                    inSubpoints = false;
                    continue;
                }

                // Headers
                if (isHeader(line)) {
                    processedText.append(line).append("\n"); // Only header text, no <<HEADER>>
                    inSubpoints = false;
                    continue;
                }

                // Subpoints / numbered points
                if (isSubpoint(line) || inSubpoints) {
                    processedText.append(line).append(" ");
                    inSubpoints = true;
                    if (line.endsWith(".")) {
                        processedText.append("\n");
                        inSubpoints = false;
                    }
                    continue;
                }

                // Normal paragraph / continuation
                processedText.append(line).append(" ");
                if (line.endsWith(".") || line.endsWith(":") || line.endsWith(";")) {
                    processedText.append("\n");
                }
            }

            return processedText.toString().trim();
        }
    }

    private String clean(String line) {
        if (line == null) return "";
        return line.replace("\u00A0", " ")
                   .replace("\u200B", "")
                   .trim();
    }

    private boolean isHeader(String line) {
        if (line == null || line.trim().isEmpty()) return false;
        Matcher matcher = HEADER_PATTERN.matcher(line);
        return matcher.find();
    }

    private boolean isSubpoint(String line) {
        if (line == null || line.trim().isEmpty()) return false;
        Matcher matcher = SUBPOINT_PATTERN.matcher(line);
        return matcher.find();
    }

    private boolean isIsolatedISOReference(String line) {
        String trimmed = line.trim();
        if (trimmed.matches(".*ISO\\s*80369-[0-9:()A-Za-z]+.*Annex\\s+[A-Za-z].*")) return false;
        return trimmed.matches("^ISO\\s*80369-[0-9:()A-Za-z]+$");
    }

    private boolean isValidLine(String line) {
        if (line == null || line.isEmpty()) return false;
        String lower = line.toLowerCase();
        if (lower.contains("copyright") ||
            lower.contains("licensed to") ||
            lower.contains("confidential") ||
            lower.contains("draft") ||
            lower.contains("for internal use") ||
            lower.contains("printed / viewed by") ||
            lower.contains("product development") ||
            lower.contains("no further reproduction") ||
            lower.contains("page ") ||
            lower.contains("all rights reserved")) {
            return false;
        }

        if (isIsolatedISOReference(line)) return false;

        int letters = line.replaceAll("[^a-zA-Z]", "").length();
        int digits = line.replaceAll("[^0-9]", "").length();
        int total = line.length();

        if (letters < total / 2 && digits < total / 2) return false;
        if (line.matches("^[\\s.\\-_=|]+$")) return false;
        if (line.trim().length() < 5) return false;

        return true;
    }
}
