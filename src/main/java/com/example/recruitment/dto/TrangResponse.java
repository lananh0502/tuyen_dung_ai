package com.example.recruitment.dto;
import java.util.List;
import org.springframework.data.domain.Page;
public record TrangResponse<T>(List<T> noiDung, int trang, int kichThuoc,
 long tongBanGhi, int tongTrang) {
 public static <T> TrangResponse<T> tu(Page<T> page) {
  return new TrangResponse<>(page.getContent(), page.getNumber(), page.getSize(),
   page.getTotalElements(), page.getTotalPages());
 }
}
