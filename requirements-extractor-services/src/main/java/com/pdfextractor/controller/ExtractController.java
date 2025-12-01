package com.pdfextractor.controller;

import com.pdfextractor.model.Requirement;
import com.pdfextractor.service.PdfToTextService;
import com.pdfextractor.service.QuickExtractorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletResponse;
import java.io.File;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/extract")
@CrossOrigin(origins = "http://localhost:3000")
public class ExtractController {

    @Autowired
    private QuickExtractorService quickExtractorService;

    @Autowired
    private PdfToTextService pdfToTextService;

    // ------------------- Preview JSON -------------------
    @PostMapping("/preview")
    public ResponseEntity<?> extractPreview(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) return ResponseEntity.badRequest().body("No file uploaded.");

        try {
            File tempFile = File.createTempFile("uploaded-", ".pdf");
            tempFile.deleteOnExit();
            file.transferTo(tempFile);

            List<Requirement> requirements = quickExtractorService.extractRequirements(tempFile);
            return ResponseEntity.ok(requirements);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error processing PDF: " + e.getMessage());
        }
    }

    // ------------------- Extract TXT -------------------
    @PostMapping("/toTxt")
    public void extractToTxt(@RequestParam("file") MultipartFile file, HttpServletResponse response) {
        if (file.isEmpty()) {
            try { response.sendError(HttpServletResponse.SC_BAD_REQUEST, "No file uploaded."); }
            catch (IOException ex) { ex.printStackTrace(); }
            return;
        }

        try {
            File tempFile = File.createTempFile("uploaded-", ".pdf");
            tempFile.deleteOnExit();
            file.transferTo(tempFile);

            String txtContent = pdfToTextService.extractTextWithHeadings(tempFile);

            response.setContentType("text/plain");
            String filename = file.getOriginalFilename().replace(".pdf", ".txt");
            response.setHeader("Content-Disposition", "attachment; filename=\"" + filename + "\"");
            response.getWriter().write(txtContent);
            response.getWriter().flush();

        } catch (IOException e) {
            e.printStackTrace();
            try { response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Failed to extract TXT"); }
            catch (IOException ex) { ex.printStackTrace(); }
        }
    }

    // ------------------- Extract Excel -------------------
    @PostMapping("/excel")
    public void extractToExcel(@RequestParam("file") MultipartFile file, HttpServletResponse response) {
        if (file.isEmpty()) {
            try { response.sendError(HttpServletResponse.SC_BAD_REQUEST, "No file uploaded."); }
            catch (IOException ex) { ex.printStackTrace(); }
            return;
        }

        try {
            // Save uploaded file temporarily
            File tempFile = File.createTempFile("uploaded-", ".pdf");
            tempFile.deleteOnExit();
            file.transferTo(tempFile);

            // Generate Excel path
            String excelPath = quickExtractorService.convertPdfToExcel(
                    tempFile,
                    quickExtractorService.generateTempExcelPath(tempFile)
            );

            File excelFile = new File(excelPath);

            // ✅ Use original PDF name for Excel filename
            String originalName = file.getOriginalFilename();
            String baseName = (originalName != null && originalName.toLowerCase().endsWith(".pdf"))
                    ? originalName.substring(0, originalName.length() - 4)
                    : "requirements";
            String excelFileName = baseName + "_requirements.xlsx";

            // Send as download
            response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            response.setHeader("Content-Disposition", "attachment; filename=\"" + excelFileName + "\"");

            org.apache.commons.io.FileUtils.copyFile(excelFile, response.getOutputStream());
            response.flushBuffer();

        } catch (IOException e) {
            e.printStackTrace();
            try {
                response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Failed to convert PDF to Excel");
            } catch (IOException ex) {
                ex.printStackTrace();
            }
        }
    }
}
