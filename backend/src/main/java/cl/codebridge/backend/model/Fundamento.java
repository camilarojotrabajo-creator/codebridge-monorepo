package cl.codebridge.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "fundamentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Fundamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El título es obligatorio")
    @Column(nullable = false)
    private String titulo;

    @Column(length = 500)
    private String descripcion;

    @NotBlank(message = "El contenido es obligatorio")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String contenidoHtml;

    @Column(nullable = false)
    private String categoria;

    @Builder.Default
    @Column(nullable = false)
    private Boolean publicado = true;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @PrePersist
    protected void onCreate() {
        this.fechaCreacion = LocalDateTime.now();
    }
}