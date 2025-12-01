# PDF to Excel Requirements Extractor

A Java application that extracts requirements from PDF documents and exports them to Excel format, with special focus on requirements containing "shall" keywords.

## Features

- **PDF Text Extraction**: Extracts text content from PDF files using Apache PDFBox
- **Requirement Parsing**: Identifies and parses requirements containing keywords like "shall", "must", and "should"
- **Excel Export**: Exports requirements to Excel format with proper formatting
- **Interactive Mode**: User-friendly command-line interface
- **Batch Processing**: Can be used programmatically for batch processing

## Requirements

- Java 11 or higher
- Maven 3.6 or higher

## Dependencies

- Apache PDFBox 2.0.29 (for PDF processing)
- Apache POI 5.2.4 (for Excel processing)
- SLF4J (for logging)

## Installation

1. Clone or download this project
2. Navigate to the project directory
3. Build the project using Maven:

```bash
mvn clean compile
```

## Usage

### Interactive Mode

Run the application and follow the prompts:

```bash
mvn exec:java -Dexec.mainClass="com.pdfextractor.PdfToExcelExtractor"
```

The application will:
1. Ask for the path to your PDF file
2. Ask for the output Excel file path (optional - will generate default name)
3. Process the PDF and extract requirements
4. Export the results to Excel

### Batch Processing

You can also use the application programmatically:

```java
PdfToExcelExtractor.processPdfFile("input.pdf", "output.xlsx");
```

## Output Format

The Excel file will contain the following columns:

| Column | Description |
|--------|-------------|
| Requirement ID | Unique identifier (REQ-1, REQ-2, etc.) |
| Section | Section number if found in the text |
| Keyword | The requirement keyword (shall, must, should) |
| Requirement Text | The complete requirement text |

## How It Works

1. **Text Extraction**: The application uses Apache PDFBox to extract all text content from the PDF
2. **Requirement Identification**: It searches for sentences containing requirement keywords ("shall", "must", "should")
3. **Parsing**: Each identified requirement is parsed to extract:
   - The requirement keyword
   - Section numbers (if present)
   - The complete requirement text
4. **Filtering**: Only requirements containing "shall" are exported to Excel
5. **Excel Generation**: The requirements are formatted and exported to an Excel file with proper styling

## Example

If your PDF contains text like:
> "The system shall provide user authentication. The system should be secure."

The Excel output will contain:
- Requirement ID: REQ-1
- Section: (empty)
- Keyword: shall
- Requirement Text: "The system shall provide user authentication."

## Building Executable JAR

To create an executable JAR file:

```bash
mvn clean package
```

This will create a JAR file in the `target` directory that can be run with:

```bash
java -jar target/pdf-to-excel-extractor-1.0.0.jar
```

## Troubleshooting

### Common Issues

1. **PDF file not found**: Ensure the PDF file path is correct and the file exists
2. **No requirements found**: The PDF might not contain sentences with "shall", "must", or "should" keywords
3. **Excel file creation error**: Ensure you have write permissions in the output directory

### Logs

The application uses SLF4J for logging. Check the console output for detailed information about the processing steps.

## License

This project is provided as-is for educational and development purposes.
