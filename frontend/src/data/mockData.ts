export type ViewId =
  | 'login'
  | 'register'
  | 'dashboard'
  | 'foundations'
  | 'catalog'
  | 'training'
  | 'teacher-dashboard'
  | 'teacher-catalog'
  | 'teacher-form';

export type UserRole = 'student' | 'teacher';
export type PublishStatus = 'Publicada' | 'Borrador';

export type TopicName = 'Clases y Objetos' | 'Funciones' | 'Arquitectura MVC';
export type LevelName = 'Básico' | 'Intermedio';
export type CapsuleStatus = 'Pendiente' | 'Dominada';

export interface TopicProgress {
  id: string;
  name: TopicName;
  description: string;
  completed: number;
  total: number;
  accentColor: string;
  bgTint: string;
}

export interface CapsuleOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface Capsule {
  id: string;
  title: string;
  topic: TopicName;
  level: LevelName;
  language: string;
  duration: string;
  status: CapsuleStatus;
  publishStatus: PublishStatus;
  errorRate?: number;
  fileName: string;
  problemStatement: string;
  hint: string;
  codeLines: string[];
  bugLine: number; // 1-indexed
  options: CapsuleOption[];
  defaultSelectedOptionId?: string;
  explanation: string;
}

export const STUDENT_PROFILE = {
  name: 'Sofía Morales',
  shortName: 'Sofía M.',
  role: 'En reconversión a Backend Java',
  streakDays: 5,
  pendingToday: 3,
  masteredTotal: 14,
};

export const TOPIC_PROGRESS: TopicProgress[] = [
  {
    id: 'clases',
    name: 'Clases y Objetos',
    description: 'Constructores, encapsulamiento y referencias nulas.',
    completed: 5,
    total: 6,
    accentColor: '#3B5BDB',
    bgTint: '#EDF2FF',
  },
  {
    id: 'funciones',
    name: 'Funciones',
    description: 'Parámetros, retornos claros y casos límite.',
    completed: 6,
    total: 8,
    accentColor: '#7048E8',
    bgTint: '#F3F0FF',
  },
  {
    id: 'mvc',
    name: 'Arquitectura MVC',
    description: 'Controladores, servicios y flujo de datos seguro.',
    completed: 3,
    total: 6,
    accentColor: '#10B981',
    bgTint: '#ECFDF5',
  },
];

export const CAPSULES: Capsule[] = [
  {
    id: 'cap-mvc-null',
    title: 'NullPointerException al consultar pedido en el Controlador',
    topic: 'Arquitectura MVC',
    level: 'Básico',
    language: 'Java / Spring',
    duration: '3 min',
    status: 'Pendiente',
    publishStatus: 'Publicada',
    errorRate: 42,
    fileName: 'PedidoController.java',
    problemStatement:
      'Cuando un estudiante busca un pedido con un ID que no existe en la base de datos, el endpoint devuelve un error 500 inesperado en lugar de responder con un 404 amigable. Haz clic en la línea exacta donde ocurre el fallo.',
    hint: 'Observa qué ocurre si `buscarPorId(id)` devuelve `null` y en la siguiente línea intentamos acceder a un método sobre ese objeto sin comprobar si existe.',
    codeLines: [
      '@RestController',
      '@RequestMapping("/api/pedidos")',
      'public class PedidoController {',
      '    @GetMapping("/{id}")',
      '    public ResponseEntity<String> verEstado(@PathVariable Long id) {',
      '        Pedido pedido = pedidoService.buscarPorId(id);',
      '        return ResponseEntity.ok(pedido.getEstado().toUpperCase());',
      '    }',
      '    // Si pedido es null, llamar a .getEstado() detiene la ejecución',
      '    public boolean existe(Long id) {',
      '        return pedidoService.buscarPorId(id) != null;',
      '    }',
      '}',
    ].slice(0, 12),
    bugLine: 7,
    options: [
      {
        id: 'opt-a',
        label: 'Cambiar @GetMapping("/{id}") por @PostMapping("/{id}") para evitar consultas vacías.',
        isCorrect: false,
      },
      {
        id: 'opt-b',
        label: 'Validar si `pedido == null` antes de llamar a `pedido.getEstado()` y devolver `ResponseEntity.notFound().build()`.',
        isCorrect: true,
      },
      {
        id: 'opt-c',
        label: 'Quitar `.toUpperCase()` porque Java no permite encadenar dos métodos seguidos.',
        isCorrect: false,
      },
    ],
    defaultSelectedOptionId: 'opt-b',
    explanation:
      '¡Exacto! En la línea 7 intentamos llamar a `pedido.getEstado()` sin verificar antes si `pedido` es `null`. Cuando el ID no existe, `buscarPorId(id)` devuelve `null` y Java lanza un `NullPointerException`. Si validamos primero con `if (pedido == null)`, el mesero (Controlador) puede avisar con calma usando un 404 Not Found.',
  },
  {
    id: 'cap-cls-constructor',
    title: 'Atributo `nombre` queda vacío al instanciar Alumno',
    topic: 'Clases y Objetos',
    level: 'Básico',
    language: 'Java / Spring',
    duration: '3 min',
    status: 'Pendiente',
    publishStatus: 'Publicada',
    errorRate: 31,
    fileName: 'Alumno.java',
    problemStatement:
      'Al crear un nuevo `Alumno("Lucía")`, el método `getNombre()` devuelve `null`. Encuentra la línea del constructor donde se pierde el valor.',
    hint: 'Fíjate en la diferencia entre el parámetro local `nombre` y el atributo de la clase `this.nombre`.',
    codeLines: [
      'public class Alumno {',
      '    private String nombre;',
      '    private int progreso;',
      '',
      '    public Alumno(String nombre) {',
      '        // Se asigna el parámetro sobre sí mismo',
      '        nombre = nombre;',
      '        this.progreso = 0;',
      '    }',
      '    public String getNombre() {',
      '        return this.nombre;',
      '    }',
      '}',
    ].slice(0, 12),
    bugLine: 7,
    options: [
      {
        id: 'opt-a',
        label: 'Declarar `nombre` como `public` en la línea 2.',
        isCorrect: false,
      },
      {
        id: 'opt-b',
        label: 'Usar `this.nombre = nombre;` en la línea 7 para referirse al atributo del objeto.',
        isCorrect: true,
      },
      {
        id: 'opt-c',
        label: 'Eliminar `this.progreso = 0;` del constructor.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Muy bien visto! Al escribir `nombre = nombre;`, Java asigna el parámetro sobre sí mismo y deja intacto el atributo `this.nombre` (que vale `null` por defecto). Con `this.nombre = nombre;` guardamos el dato dentro del objeto.',
  },
  {
    id: 'cap-fn-descuento',
    title: 'Cálculo de descuento devuelve 0 en división entera',
    topic: 'Funciones',
    level: 'Básico',
    language: 'Java / Spring',
    duration: '3 min',
    status: 'Pendiente',
    publishStatus: 'Publicada',
    errorRate: 28,
    fileName: 'CalculadoraPrecio.java',
    problemStatement:
      'La función debería aplicar un 20% de descuento al precio, pero siempre termina descontando 0. ¿En qué línea se trunca el cálculo?',
    hint: 'En Java, dividir dos números enteros (`20 / 100`) descarta los decimales y da `0`.',
    codeLines: [
      'public class CalculadoraPrecio {',
      '    public double aplicarDescuento(double precio, int porcentaje) {',
      '        if (precio <= 0) {',
      '            return 0.0;',
      '        }',
      '        // Cálculo del factor de descuento',
      '        double factor = porcentaje / 100;',
      '        double rebaja = precio * factor;',
      '        return precio - rebaja;',
      '    }',
      '    // Fin de CalculadoraPrecio',
      '}',
    ],
    bugLine: 7,
    options: [
      {
        id: 'opt-a',
        label: 'Dividir entre `100.0` (`porcentaje / 100.0`) para forzar división decimal.',
        isCorrect: true,
      },
      {
        id: 'opt-b',
        label: 'Cambiar el tipo de retorno de `double` a `int`.',
        isCorrect: false,
      },
      {
        id: 'opt-c',
        label: 'Mover `return 0.0;` al final de la función.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Excelente ojo! Como `porcentaje` y `100` son enteros (`int`), Java realiza una división entera: `20 / 100` resulta `0`. Al usar `100.0`, Java convierte la operación a decimal y conserva `0.20`.',
  },
  {
    id: 'cap-mvc-service',
    title: 'Controlador accede directo al Repositorio saltándose la lógica',
    topic: 'Arquitectura MVC',
    level: 'Intermedio',
    language: 'Java / Spring',
    duration: '4 min',
    status: 'Dominada',
    publishStatus: 'Publicada',
    errorRate: 19,
    fileName: 'UsuarioController.java',
    problemStatement:
      'El controlador guarda usuarios sin encriptar la contraseña porque se saltó la capa de servicio. Ubica la línea que rompe la separación de responsabilidades.',
    hint: 'El mesero (Controlador) no debe entrar directo a la bodega (Repositorio) si existe una cocina (Servicio) que prepara los datos.',
    codeLines: [
      '@RestController',
      '@RequestMapping("/api/usuarios")',
      'public class UsuarioController {',
      '    private final UsuarioRepository repo;',
      '    public UsuarioController(UsuarioRepository repo) { this.repo = repo; }',
      '    @PostMapping',
      '    public Usuario crear(@RequestBody Usuario nuevo) {',
      '        return repo.save(nuevo);',
      '    }',
      '    @GetMapping("/ping")',
      '    public String ping() { return "ok"; }',
      '}',
    ],
    bugLine: 8,
    options: [
      {
        id: 'opt-a',
        label: 'Inyectar `UsuarioService` y llamar a `usuarioService.registrar(nuevo)` en lugar de `repo.save`.',
        isCorrect: true,
      },
      {
        id: 'opt-b',
        label: 'Eliminar `@RequestBody` de los parámetros del método.',
        isCorrect: false,
      },
      {
        id: 'opt-c',
        label: 'Cambiar `@RestController` por `@Service`.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Genial! En MVC, el Controlador coordina la petición HTTP, pero las reglas de negocio (como validar o encriptar) viven en el Modelo/Servicio.',
  },
  {
    id: 'cap-cls-equals',
    title: 'Comparación de cadenas con `==` falla al validar rol',
    topic: 'Clases y Objetos',
    level: 'Básico',
    language: 'Java / Spring',
    duration: '3 min',
    status: 'Dominada',
    publishStatus: 'Publicada',
    errorRate: 24,
    fileName: 'ValidadorAcceso.java',
    problemStatement:
      'Aunque el rol recibido es `"ADMIN"`, la condición devuelve `false`. Señala la línea donde se comparan mal los Strings.',
    hint: 'En Java, `==` compara referencias en memoria, no el texto contenido dentro del String.',
    codeLines: [
      'public class ValidadorAcceso {',
      '    public boolean esAdministrador(String rolInput) {',
      '        if (rolInput == null) {',
      '            return false;',
      '        }',
      '        String rolEsperado = new String("ADMIN");',
      '        if (rolInput == rolEsperado) {',
      '            return true;',
      '        }',
      '        return false;',
      '    }',
      '}',
    ],
    bugLine: 7,
    options: [
      {
        id: 'opt-a',
        label: 'Usar `"ADMIN".equals(rolInput)` en lugar de `==`.',
        isCorrect: true,
      },
      {
        id: 'opt-b',
        label: 'Cambiar `return false;` de la línea 4 a `return true;`.',
        isCorrect: false,
      },
      {
        id: 'opt-c',
        label: 'Convertir `rolInput` a `char` antes de comparar.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Así es! Para comparar el contenido de dos objetos `String` en Java siempre debemos usar `.equals()`, porque `==` solo comprueba si apuntan al mismo espacio en memoria.',
  },
  {
    id: 'cap-fn-bucle',
    title: 'Bucle `for` lanza `IndexOutOfBoundsException` en el último elemento',
    topic: 'Funciones',
    level: 'Básico',
    language: 'Java / Spring',
    duration: '3 min',
    status: 'Dominada',
    publishStatus: 'Publicada',
    errorRate: 22,
    fileName: 'ListaNotas.java',
    problemStatement:
      'Al recorrer una lista de calificaciones para sumarlas, el programa se detiene al llegar al final. Encuentra la línea del límite incorrecto.',
    hint: 'Si una lista tiene 4 elementos, sus índices van del `0` al `3`, nunca al `4`.',
    codeLines: [
      'import java.util.List;',
      'public class ListaNotas {',
      '    public int sumarNotas(List<Integer> notas) {',
      '        int total = 0;',
      '        // Recorremos cada nota de la lista',
      '        for (int i = 0; i <= notas.size(); i++) {',
      '            total += notas.get(i);',
      '        }',
      '        return total;',
      '    }',
      '    // Fin de la clase',
      '}',
    ],
    bugLine: 6,
    options: [
      {
        id: 'opt-a',
        label: 'Cambiar la condición `i <= notas.size()` por `i < notas.size()`.',
        isCorrect: true,
      },
      {
        id: 'opt-b',
        label: 'Iniciar `int i = 1` en lugar de `0`.',
        isCorrect: false,
      },
      {
        id: 'opt-c',
        label: 'Cambiar `total += notas.get(i);` por `total = i;`.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Correcto! Como los índices empiezan en `0`, el último elemento válido está en `notas.size() - 1`. Usar `<=` intenta leer una posición que no existe.',
  },
  {
    id: 'cap-mvc-pathvar',
    title: 'Nombre de `@PathVariable` no coincide con la ruta URL',
    topic: 'Arquitectura MVC',
    level: 'Básico',
    language: 'Java / Spring',
    duration: '3 min',
    status: 'Pendiente',
    publishStatus: 'Borrador',
    errorRate: 0,
    fileName: 'CursoController.java',
    problemStatement:
      'Spring Boot lanza un error al recibir `/api/cursos/15` porque no logra vincular el parámetro de la URL. Identifica la línea desalineada.',
    hint: 'Compara el nombre entre llaves en `@GetMapping` con el nombre de la variable en el método.',
    codeLines: [
      '@RestController',
      '@RequestMapping("/api/cursos")',
      'public class CursoController {',
      '    @GetMapping("/{cursoId}")',
      '    public String obtenerDetalle(',
      '            @PathVariable Long id) {',
      '        return "Curso número: " + id;',
      '    }',
      '    @GetMapping',
      '    public String listar() { return "Todos"; }',
      '    // Fin controlador',
      '}',
    ],
    bugLine: 6,
    options: [
      {
        id: 'opt-a',
        label: 'Especificar `@PathVariable("cursoId") Long id` o renombrar el parámetro a `cursoId`.',
        isCorrect: true,
      },
      {
        id: 'opt-b',
        label: 'Quitar `/api/cursos` de `@RequestMapping`.',
        isCorrect: false,
      },
      {
        id: 'opt-c',
        label: 'Cambiar el retorno `String` por `void`.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Bien detectado! La ruta define `{cursoId}`, pero el parámetro esperaba `id`. Al alinear ambos nombres, Spring sabe exactamente qué valor inyectar.',
  },
  {
    id: 'cap-fn-return',
    title: 'Función de validación ignora el resultado de la comprobación',
    topic: 'Funciones',
    level: 'Intermedio',
    language: 'Java / Spring',
    duration: '4 min',
    status: 'Dominada',
    publishStatus: 'Borrador',
    errorRate: 0,
    fileName: 'CorreoValidator.java',
    problemStatement:
      'Incluso cuando el correo no tiene `@`, el método retorna `true`. Encuentra la línea donde se omite devolver el resultado real.',
    hint: 'Revisa qué hace la última línea después del bloque `if`.',
    codeLines: [
      'public class CorreoValidator {',
      '    public boolean esValido(String email) {',
      '        if (email == null || email.isBlank()) {',
      '            return false;',
      '        }',
      '        boolean tieneArroba = email.contains("@");',
      '        // Devuelve siempre verdadero por descuido',
      '        return true;',
      '    }',
      '    // Fin validador',
      '    // Auxiliar',
      '}',
    ],
    bugLine: 8,
    options: [
      {
        id: 'opt-a',
        label: 'Devolver `return tieneArroba;` en la línea 8.',
        isCorrect: true,
      },
      {
        id: 'opt-b',
        label: 'Borrar la línea 3 porque `email` nunca es nulo.',
        isCorrect: false,
      },
      {
        id: 'opt-c',
        label: 'Cambiar `contains("@")` por `contains(" ")`.',
        isCorrect: false,
      },
    ],
    explanation:
      '¡Perfecto! Calculamos `tieneArroba` en la línea 6, pero nunca lo devolvimos. Retornar `tieneArroba` conecta la lógica con la respuesta.',
  },
];
