package com.example.recruitment.repository;

import com.example.recruitment.model.VaiTro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VaiTroRepository extends JpaRepository<VaiTro, Long> {

    Optional<VaiTro> findByMaVaiTro(String maVaiTro);
}
