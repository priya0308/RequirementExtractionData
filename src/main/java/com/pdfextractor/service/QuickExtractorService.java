package com.pdfextractor.service;

import com.pdfextractor.model.Requirement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@Service
public class QuickExtractorService {

    @Autowired
    private PdfToTextService pdfToTextService;

    @Autowired
    private RequirementParserService requirementParserService;

    @Autowired
    private ExcelExporterService excelExporterService;

    /**
     * Extract requirements from a PDF file.
     * Also writes the text file with <parX> format for each paragraph.
     */
    public List<Requirement> extractRequirements(File pdfFile) throws IOException {
        // Extract full text from PDF
        String txtContent = pdfToTextService.extractTextWithHeadings(pdfFile);

        // Parse requirements (paragraph-based)
        List<Requirement> requirements = requirementParserService.parseRequirements(txtContent);

        // Create temp file
        Path cwd = Path.of("").toAbsolutePath();
        String fileName = pdfFile.getName();
        int dot = fileName.lastIndexOf('.');
        fileName = (dot == -1) ? fileName : fileName.substring(0, dot);
        Path tmp = Files.createTempFile(cwd, fileName, ".txt");

        // Write each requirement's text into temp file in <parX> format
        StringBuilder sb = new StringBuilder();
        for (Requirement req : requirements) {
            sb.append(req.getRequirementText()).append(System.lineSeparator());
        }
        Files.writeString(tmp, sb.toString());
        System.out.println("Temp file created " + tmp.toAbsolutePath());

        // Assign REQ IDs if missing (already done in parser for paragraph extraction)
        int counter = 1;
        for (Requirement req : requirements) {
            if (req.getRequirementId() == null || req.getRequirementId().isEmpty()) {
                req.setRequirementId("REQ-" + counter++);
            }
        }

        return requirements;
    }

    /**
     * Convert PDF to Excel and return the Excel path.
     */
    public String convertPdfToExcel(File pdfFile, String outputExcelPath) throws IOException {
        List<Requirement> requirements = extractRequirements(pdfFile);
        excelExporterService.exportRequirementsToExcel(requirements, outputExcelPath);
        return outputExcelPath;
    }

    /**
     * Generate a temporary Excel file path for the PDF.
     */
    public String generateTempExcelPath(File pdfFile) {
        String baseName = pdfFile.getName().replace(".pdf", "");
        String uniqueId = UUID.randomUUID().toString().substring(0, 8);
        return pdfFile.getParent() + File.separator + baseName + "-" + uniqueId + ".xlsx";
    }
}
