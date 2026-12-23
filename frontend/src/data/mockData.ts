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
      'Cuando un usuario busca un pedido con un ID que no existe en la base de datos, el endpoint devuelve un error 500 inesperado en lugar de responder con un 404 amigable. Haz clic en la línea exacta donde ocurre el fallo.',
    hint: 'Tip de MichiCode: antes de pedirle datos a un objeto, pregúntate si realmente existe. Si `buscarPorId(id)` devuelve `null`, encadenar `.getEstado()` detiene el programa.',
    codeLines: [
      '@RestController',
      '@RequestMapping("/api/pedidos")',
      'public class PedidoController {',
      '    @GetMapping("/{id}")',
      '    public ResponseEntity<String> verEstado(@PathVariable Long id) {',
      '        Pedido pedido = pedidoService.buscarPorId(id);',
      '        return ResponseEntity.ok(pedido.getEstado().toUpperCase());',
      '    }',
      '    public boolean existe(Long id) {',
      '        return pedidoService.buscarPorId(id) != null;',
      '    }',
      '}',
    ],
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
    explanation:
      '¡Exacto! Analogía: es como pedirle a un mesero que lea la etiqueta de una caja que no llegó; si intenta abrirla sin revisar primero, se cae el servicio. En la línea 7 llamamos a `pedido.getEstado()` sin comprobar si `pedido` es `null`. Validar con `if (pedido == null) return ResponseEntity.notFound().build();` evita el `NullPointerException` y responde con un 404 claro.',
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
    hint: 'Tip de MichiCode: cuando el parámetro y el atributo se llaman igual, usa `this.` para señalar el cajón que pertenece al objeto.',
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
    ],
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
      '¡Muy bien visto! Analogía: es como escribir un nombre en el post-it de entrada y pegarlo encima del mismo post-it en vez de guardarlo en la ficha del alumno. Al escribir `nombre = nombre;`, Java deja el atributo `this.nombre` en `null`. Con `this.nombre = nombre;` el dato queda guardado dentro del objeto.',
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
    hint: 'Tip de MichiCode: en Java, dividir dos números enteros (`20 / 100`) corta los decimales y devuelve `0`.',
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
      '¡Excelente ojo! Analogía: si repartes 20 monedas entre 100 personas sin poder partir las monedas, a cada una le tocan 0 monedas enteras. En Java pasa igual cuando ambos lados son `int`. Al escribir `porcentaje / 100.0`, conviertes la operación a decimal (`double`) y obtienes `0.20`.',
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
    hint: 'Tip de MichiCode: el Controlador solo recibe y responde peticiones HTTP; las reglas de negocio (validar o encriptar) viven en el Servicio.',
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
      '¡Genial! Analogía: el mesero (Controlador) no entra directo a la bodega (Repositorio) a buscar ingredientes crudos; se los pide a la cocina (Servicio), que los prepara y valida. Llamar a `usuarioService.registrar(nuevo)` asegura que las reglas de seguridad se cumplan siempre.',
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
    hint: 'Tip de MichiCode: en Java, `==` compara direcciones de memoria, no el texto que lleva el `String` adentro.',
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
      '¡Así es! Analogía: dos sobres pueden traer exactamente la misma carta adentro (`"ADMIN"`), pero seguir siendo dos sobres distintos en ubicaciones diferentes. `==` revisa si es el mismo sobre; `.equals()` abre ambos y compara el texto. Usar `"ADMIN".equals(rolInput)` además evita errores si `rolInput` llegara a ser `null`.',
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
    hint: 'Tip de MichiCode: en Java se empieza a contar desde `0`. Si hay 4 elementos, el último índice válido es el `3`, nunca el `4`.',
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
      '¡Correcto! Analogía: en un edificio de 4 pisos numerados del 0 al 3, no existe el piso 4; si intentas subir ahí, te sales del rango. Como `notas.size()` vale 4, usar `i < notas.size()` detiene el recorrido justo en el índice 3.',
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
    hint: 'Tip de MichiCode: el nombre entre llaves `{...}` en `@GetMapping` debe coincidir exactamente con el parámetro `@PathVariable`.',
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
      '¡Bien detectado! Analogía: es como etiquetar un casillero como `cursoId` en la puerta y luego pedirle al recepcionista el paquete `id`; no sabrá cuál entregar. Al usar `@PathVariable("cursoId") Long id` (o renombrar ambos a `cursoId`), Spring conecta la URL con tu método.',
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
    hint: 'Tip de MichiCode: si guardas un cálculo en una variable booleana, asegúrate de devolver esa variable en el `return`.',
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
      '¡Perfecto! Analogía: es como revisar un boleto en la puerta, anotar si es válido o no en tu libreta y luego dejar pasar a todos diciendo "¡Adelante!". Al cambiar `return true;` por `return tieneArroba;`, el método devuelve el resultado real de la validación.',
  },
];