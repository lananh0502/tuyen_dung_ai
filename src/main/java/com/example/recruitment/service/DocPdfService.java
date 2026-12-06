package com.example.recruitment.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;

@Service
public class DocPdfService {

    public String docVanBan(Path duongDan) {
        try (PDDocument pdf = Loader.loadPDF(duongDan.toFile())) {

            if (!pdf.getCurrentAccessPermission().canExtractContent()) {
                throw new IllegalArgumentException("File PDF khong cho phep trich xuat noi dung");
            }

            PDFTextStripper boDoc = new PDFTextStripper();
            boDoc.setSortByPosition(true);

            return boDoc.getText(pdf).trim();

        } catch (IOException e) {
            throw new IllegalArgumentException(
                    "Khong doc duoc PDF. Kiem tra file co bi hong hoac co mat khau",
                    e);
        }
    }
}
