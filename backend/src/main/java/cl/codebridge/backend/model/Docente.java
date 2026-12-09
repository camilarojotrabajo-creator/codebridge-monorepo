package cl.codebridge.backend.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@DiscriminatorValue("DOCENTE")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Docente extends Usuario {

    @Column(length = 120)
    private String especialidad;

    @Column(length = 120)
    private String departamento;

    @Builder.Default
    @OneToMany(mappedBy = "docente", cascade = CascadeType.ALL)
    private List<Curso> cursos = new ArrayList<>();
}