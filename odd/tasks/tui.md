# TUI por proyecto con temas de responsabilidad

Rama tui sobre el minimo en espanol. 4 main.cpp (tema x almacenamiento),
2 vista.h (una por proyecto), nucleos de lista generalizados a plantilla.

## Specs

- S1: "crea una rama llamada tui que sera el minimal con un main.cpp que implemente la TUI, basica sin librerias que es un menu de opciones"
- S2: "aumenta modulo view.h que se encarga de abstraer funciones que reenderizan (agregalo por proyecto burbuja o pila-cola no en general), cada uno tiene su main.cpp"
- S3: "Para Burbuja seria 1. Ordenar por Ordenacion Burbuja 2. Mostrar Lista 3. Modificar Lista (aparece submenu con a. Reescribir b. Insertar c. Borrar d. Vaciar"
- S4: "El menu es igual para listas y arreglos (pero cada uno lo implementa con las funciones que vienen en su modulo), asi que al final van a ser 4 main.cpp por tema y por arreglo o lista"
- S5: "En pila-cola tmb tiene ingresar n al principio En su menu aparece las operaciones de una pila y las de mostrar la pila completa"
- S6: "Manten una preview del arreglo en el menu y despues de cada operacion Ponga Presione Enter para regresar al menu..., Utiliza clear para limpiar entre operaciones"
- S7: "que sea compatible con windows y linux (usar la menor cantidad posible de # para la compatibilidad solo si es necesario por ejemplo en el clear)"
- S8: "Bubble sort ordena por promedio, para sacar cuantiles (tercio superior, quinto superior) y en la entrada comprobar que el codigo sea de 10 digitos numericos, promedio este entre 0 y 20, nombre solo tenga letras y no numeros"
- S9: "Pedido { Persona persona { string nombre; string codigo }; Pedidos[PEDIDOS_MAXIMO] { string nombre; unsigned cantidad }} Verificar que nombre solo tenga letras, no pasarse de PEDIDOS_MAXIMO, codigo de 10 digitos numericos. Guardar y Desempaquetar en una Cola"
- S10: "Guardar una variable global con cursos por defecto Cursos[], Tmb hacer operaciones para matricularse, desmatricularse, vaciar matriculas, deshacer. Guardar el historial los estados para poder recuperar el anterior"
- S11: decisiones del dueno: reparto Burbuja-Notas, Cola-Pedidos, Pila-Matricula; 2 vistas; nodos de lista a plantilla; deshacer multinivel
- S12: "Agrega esto en la rama tui manteniendo el minimo"

## Tasks

- T1 (S11): generalizar nucleos de lista a plantilla Nodo<Tipo> en pila-cola y burbuja. Ruta: inline. Commit: a19e445
- T2 (S1-S4,S6-S8): burbuja/vista.h con Estudiante y validaciones; insertar_en/borrar_en/vaciar en nucleos de burbuja; 2 main.cpp; objetivos en Makefile. Ruta: inline. Commit: da3241b
- T3 (S1-S2,S5-S6,S9-S10): pila-cola/vista.h con Pedido y Matricula/Historial; 2 main.cpp con pila y cola; objetivos en Makefile. Ruta: inline. Commit: 87fab2c
- T4 (S12): verificacion final make + corridas con entrada simulada + ASCII + sin comentarios. Ruta: inline. Commit: (este)

## Log

- L1: "Bien ahora pasamos a la tui, crea una rama llamada tui que sera el minimal con un main.cpp que implemente la TUI, basica sin librerias que es un menu de opciones, aumenta modulo view.h que se encarga de abstraer funciones que reenderizan (agregalo por proyecto burbuja o pila-cola no en general), cada uno tiene su main.cpp. Para Burbuja seria 1. Ordenar por Ordenacion Burbuja 2. Mostrar Lista 3. Modificar Lista (aparece submenu con a. Reescribir b. Insertar c. Borrar d. Vaciar (en Reescribir le permite ingresar un nuevos valores y reescribir el original como el insertar n del principio, Insertar pregunta que indice (pueden ingresar mostrando la lista original arriba con sus indices y luego el nuevo valor, borra tmb imprime la lista con sus indice y pide un indice, vaciar pide confirmacion)) El menu es igual para listas y arreglos (pero cada uno lo implementa con las funciones que vienen en su modulo), asi que al final van a ser 4 main.cpp por tema y por arreglo o lista. En pila-cola tmb tiene ingresar n al principio En su menu aparece las operaciones de una pila y las de mostrar la pila completa. Manten una preview del arreglo en el menu y despues de cada operacion Ponga Presione Enter para regresar al menu..., Utiliza clear para limpiar entre operaciones. Y que sea compatible con windows y linux (usar la menor cantidad posible de # para la compatibilidad solo si es necesario por ejemplo en el clear)."
- L2: temas propuestos por el dueno (notas por cuantiles, pedidos en cola, matricula con historial) y sus respuestas: reparto confirmado, 2 vistas, generalizar nodos, deshacer multinivel.
