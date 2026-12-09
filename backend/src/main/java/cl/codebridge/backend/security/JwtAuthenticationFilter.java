package cl.codebridge.backend.security;

import cl.codebridge.backend.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7).trim();
        String correo;
        try {
            correo = jwtService.extraerCorreo(token);
        } catch (Exception ex) {
            log.warn("Token JWT inválido al extraer correo: {}", ex.getMessage());
            filterChain.doFilter(request, response);
            return;
        }

        if (correo != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            usuarioRepository.findByCorreoIgnoreCase(correo).ifPresentOrElse(usuario -> {
                boolean activo = Boolean.TRUE.equals(usuario.getActivo());
                boolean valido = jwtService.esTokenValido(token, usuario.getCorreo());
                if (activo && valido) {
                    String rolNombre = usuario.getRol() != null ? usuario.getRol().name() : "ESTUDIANTE";
                    List<SimpleGrantedAuthority> authorities = List.of(
                            new SimpleGrantedAuthority("ROLE_" + rolNombre)
                    );
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(usuario.getCorreo(), null, authorities);
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                } else {
                    log.warn("Usuario {} no autenticado en filtro JWT (activo={}, valido={})", correo, activo, valido);
                }
            }, () -> log.warn("Usuario no encontrado en BD para correo del token: {}", correo));
        }

        filterChain.doFilter(request, response);
    }
}