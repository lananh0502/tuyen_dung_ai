package com.example.recruitment.controller;

import com.example.recruitment.dto.ThongKeQuanTriResponse;
import com.example.recruitment.service.ThongKeQuanTriService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/thong-ke")
@PreAuthorize("hasRole('QUAN_TRI')")
public class ThongKeQuanTriController {

    private final ThongKeQuanTriService service;

    public ThongKeQuanTriController(
            ThongKeQuanTriService service) {

        this.service = service;
    }

    @GetMapping
    public ThongKeQuanTriResponse thongKe(
            @RequestParam(name = "thang", required = false)
            String thang,

            @RequestParam(name = "idPhongBan", required = false)
            Long idPhongBan) {

        return service.thongKe(thang, idPhongBan);
    }
}