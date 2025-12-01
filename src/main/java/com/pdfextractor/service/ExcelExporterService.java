package com.pdfextractor.service;

import com.pdfextractor.model.Requirement;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.FileOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ExcelExporterService {

    public void exportRequirementsToExcel(List<Requirement> requirements, String outputExcelPath) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Requirements");

        int rowCount = 0;

        // Create header row (optional, can skip if you want no headers)
        Row headerRow = sheet.createRow(rowCount++);
        headerRow.createCell(0).setCellValue("Requirement ID");
        headerRow.createCell(1).setCellValue("Context Heading");
        headerRow.createCell(2).setCellValue("Requirement Text");
        // headerRow.createCell(3).setCellValue("Keyword");
        // headerRow.createCell(4).setCellValue("Type");

        // Write actual data
        for (Requirement req : requirements) {
            // Skip if the row itself looks like a header (optional check)
            if (req.getKeyword() != null && req.getKeyword().equalsIgnoreCase("Keyword") &&
                req.getType() != null && req.getType().equalsIgnoreCase("Type")) {
                continue; // skip header-like row
            }

            Row row = sheet.createRow(rowCount++);
            row.createCell(0).setCellValue(req.getRequirementId());
            row.createCell(1).setCellValue(req.getContextHeading());
            row.createCell(2).setCellValue(req.getRequirementText());
            row.createCell(3).setCellValue(req.getKeyword() != null ? req.getKeyword() : "");
            row.createCell(4).setCellValue(req.getType() != null ? req.getType() : "");
        }

        // Autosize columns for better readability
        for (int i = 0; i <= 4; i++) {
            sheet.autoSizeColumn(i);
        }

        try (FileOutputStream fos = new FileOutputStream(outputExcelPath)) {
            workbook.write(fos);
        }
        workbook.close();
    }
}
