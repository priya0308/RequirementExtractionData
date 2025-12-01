// File: RequirementParserService.java
package com.pdfextractor.service;

import com.pdfextractor.model.Requirement;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RequirementParserService {

    private static final String HEADER_TAG_START = "<<HEADER>>";
    private static final String HEADER_TAG_END = "<</HEADER>>";
    private static final String LIST_ITEM_TAG = "<<LIST ITEM>>";
    private static final String REQUIREMENT_TAG = "<<REQUIREMENT>>";

    private String startingHeader = "General requirements";

    public List<Requirement> parseRequirements(String txtContent) {
        List<Requirement> requirements = new ArrayList<>();
        if (txtContent == null || txtContent.isEmpty()) return requirements;

        String[] lines = txtContent.split("\\r?\\n");

        boolean startExtraction = false;
        boolean expectingListItemText = false;
        boolean inSubPoints = false;
        String currentHeader = "";
        StringBuilder currentReq = new StringBuilder();
        int reqCount = 1;

        for (String line : lines) {
            line = line.trim();
            if (line.isEmpty()) {
                if (currentReq.length() > 0 && !isHeaderOrFooter(currentReq.toString())) {
                    addRequirement(requirements, currentHeader, currentReq.toString(), reqCount++);
                    currentReq.setLength(0);
                }
                expectingListItemText = false;
                inSubPoints = false;
                continue;
            }

            // Skip headers/footers entirely
            if (isHeaderOrFooter(line)) continue;

            // Skip ISO lines starting with ISO + number
            if (isISOStartLine(line)) continue;

            if (line.contains(REQUIREMENT_TAG)) {
                line = line.replace(REQUIREMENT_TAG, "").trim();
                if (line.isEmpty()) continue;
            }

            if (isTableLabel(line)) continue;

            // Context header detection
            if (isValidContextHeader(line)) {
                currentHeader = cleanHeader(line);
                if (currentHeader.toLowerCase().contains(startingHeader.toLowerCase())) {
                    startExtraction = true;
                }
                continue;
            }

            if (!startExtraction) continue;

            // List item
            if (line.equals(LIST_ITEM_TAG)) {
                expectingListItemText = true;
                continue;
            }

            if (expectingListItemText) {
                expectingListItemText = false;
                if (currentReq.length() > 0 && !isHeaderOrFooter(currentReq.toString())) {
                    addRequirement(requirements, currentHeader, currentReq.toString(), reqCount++);
                    currentReq.setLength(0);
                }
                addRequirement(requirements, currentHeader, line, reqCount++);
                continue;
            }

            // Dash requirements
            if (line.matches("^[\\s]*[—–‒―-].*$")) {
                if (currentReq.length() > 0 && !isHeaderOrFooter(currentReq.toString())) {
                    addRequirement(requirements, currentHeader, currentReq.toString(), reqCount++);
                    currentReq.setLength(0);
                }
                String dashText = line.replaceFirst("^[\\s]*[—–‒―-]\\s*", "").trim();
                addRequirement(requirements, currentHeader, dashText, reqCount++);
                continue;
            }

            // Subpoints / numbered points
            if (isSubPoint(line) || startsNewRequirement(line)) {
                if (currentReq.length() > 0 && !isHeaderOrFooter(currentReq.toString())) {
                    addRequirement(requirements, currentHeader, currentReq.toString(), reqCount++);
                    currentReq.setLength(0);
                }
                inSubPoints = true;
                currentReq.append(line).append(" ");
                continue;
            }

            // Paragraphs (if not in subpoints)
            if (!inSubPoints) {
                currentReq.append(line).append(" ");
                if (line.endsWith(".") || line.endsWith(":")) {
                    if (!isHeaderOrFooter(currentReq.toString())) {
                        addRequirement(requirements, currentHeader, currentReq.toString(), reqCount++);
                    }
                    currentReq.setLength(0);
                }
                continue;
            }

            // Subpoints continuation
            if (inSubPoints) {
                currentReq.append(line).append(" ");
            }
        }

        if (currentReq.length() > 0 && !isHeaderOrFooter(currentReq.toString())) {
            addRequirement(requirements, currentHeader, currentReq.toString(), reqCount++);
        }

        return requirements;
    }

    // ====================
    // Context header detection
    // ====================
    private boolean isValidContextHeader(String line) {
        if (line == null || line.isEmpty()) return false;
        String trimmed = line.trim();
        if (trimmed.equals(HEADER_TAG_START) || trimmed.equals(HEADER_TAG_END)) return false;

        String upper = trimmed.toUpperCase();
        if (upper.startsWith("NOTE") || upper.startsWith("WARNING") || upper.startsWith("CAUTION"))
            return false;

        if (trimmed.startsWith(HEADER_TAG_START)) return true;
        return trimmed.matches("^\\d+(\\.\\d+)*\\s+.*");
    }

    private String cleanHeader(String line) {
        line = line.trim();
        // Remove <<HEADER>> and <</HEADER>> if present
        if (line.startsWith(HEADER_TAG_START)) line = line.substring(HEADER_TAG_START.length());
        if (line.endsWith(HEADER_TAG_END)) line = line.substring(0, line.length() - HEADER_TAG_END.length());
        return line.trim();
    }

    private boolean startsNewRequirement(String line) {
        line = line.trim();
        return line.matches("^\\d+(\\.\\d+)*[\\.)]?\\s+.*");
    }

    private boolean isSubPoint(String line) {
        line = line.trim();
        return line.matches("^[a-zA-Z0-9]\\)\\s+.*");
    }

    private boolean isISOStartLine(String line) {
        // Skip lines starting with "ISO <number>" and some text
        return line.matches("^ISO\\s+[0-9]{2,5}.*");
    }

    private boolean isTableLabel(String line) {
        return line.matches("(?i)^table\\s+[A-Za-z0-9.]+\\s*[—–‒―-]?.*");
    }

    private void addRequirement(List<Requirement> list, String context, String text, int id) {
        Requirement r = new Requirement();
        r.setRequirementId("REQ-" + id);
        r.setContextHeading(context == null || context.isEmpty() ? "General" : context);
        r.setRequirementText(text.trim());
        list.add(r);
    }

    private boolean isHeaderOrFooter(String line) {
        String lower = line.toLowerCase();
        return lower.contains("copyright")
                || lower.contains("licensed to")
                || lower.contains("no further reproduction")
                || lower.contains("confidential")
                || lower.contains("printed / viewed by")
                || lower.contains("product development")
                || lower.startsWith("page ")
                || line.matches("^[\\s._\\-=]+$");
    }
}
