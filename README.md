<div lang="es">

<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="ciudad/noche.svg">
  <source media="(min-width: 1012px) and (prefers-color-scheme: light)" srcset="ciudad/atardecer.svg">
  <source media="(prefers-color-scheme: dark)" srcset="ciudad/noche-movil.svg">
  <source media="(prefers-color-scheme: light)" srcset="ciudad/atardecer-movil.svg">
  <img src="ciudad/atardecer.svg" width="840" alt="Lima en pixel art, vista desde el mar. Un letrero de azotea dice Diego Soto. Cada edificio es un mes y sus ventanas prendidas son los días con actividad en GitHub. Diego corre por la Costa Verde y se detiene a mirar la ciudad.">
</picture>

<p align="center"><sub>Cada edificio es un mes y cada ventana, un día. Si está prendida, ese día hubo actividad en mi GitHub.<br>El edificio de los fierros es el mes en curso: sigue en obra.</sub></p>

Soy **Diego Soto**, desarrollador full-stack y móvil en Lima. Estudio Ingeniería de Software en la UPC (tercio superior) y hago aplicaciones completas: la interfaz, el backend y, cuando toca, también el código del sensor. En **Influyo!**, una startup, desarrollo interfaces web y móviles. Español nativo, inglés intermedio.

[LinkedIn](https://www.linkedin.com/in/diegosoto1005/) · [diegosotoquispe9876@gmail.com](mailto:diegosotoquispe9876@gmail.com)

## Proyectos

Cada local es un proyecto: elige uno y entra.

<p align="center"><a href="https://coldcare-unified.vercel.app/"><picture><source media="(max-width: 1011px)" srcset="cuadra/coldcare-movil.svg"><img src="cuadra/coldcare.svg" width="20%" alt="ColdCare"></picture></a><a href="https://fundigsac-web.vercel.app/"><picture><source media="(max-width: 1011px)" srcset="cuadra/fundigsac-movil.svg"><img src="cuadra/fundigsac.svg" width="20%" alt="FUNDIGSAC"></picture></a><a href="https://collectionner-agile.github.io/Mobile/"><picture><source media="(max-width: 1011px)" srcset="cuadra/collectioneer-movil.svg"><img src="cuadra/collectioneer.svg" width="20%" alt="Collectioneer"></picture></a><a href="https://dmeyindustrial.com/"><picture><source media="(max-width: 1011px)" srcset="cuadra/dmey-movil.svg"><img src="cuadra/dmey.svg" width="20%" alt="DMEY Industrial"></picture></a><a href="https://promptforge-omega-flame.vercel.app/"><picture><source media="(max-width: 1011px)" srcset="cuadra/promptforge-movil.svg"><img src="cuadra/promptforge.svg" width="20%" alt="PromptForge"></picture></a></p>

### ColdCare

Mi tesis, con [Brenda Gamio](https://github.com/B-Gamio): un sistema IoT (sensores conectados a internet) que vigila que los medicamentos refrigerados se mantengan entre 2 y 8 °C. El sensor no borra una lectura hasta que el servidor confirma que la guardó. En las [36 pruebas de laboratorio](https://github.com/ColdCare1023/Backend/blob/main/docs/evidencias/paper_banco/resultados_pruebas_paper.md) que corrió Brenda, 30 de ellas con cortes de red, cortes de energía o fallas del servidor, no se perdió ni se duplicó ninguna lectura.

**Mi parte:** casi todo el frontend y la mayor parte del backend. El firmware, el programa que corre en el sensor, lo lidera Brenda; ahí hice más de la mitad del código: la seguridad, las actualizaciones remotas y buena parte de la cola que guarda las lecturas cuando no hay red.

React, TypeScript, FastAPI, PostgreSQL, MQTT y ESP32 · [Página del proyecto](https://coldcare-unified.vercel.app/) · [Frontend](https://github.com/ColdCare1023/Frontend) · [Backend](https://github.com/ColdCare1023/Backend) · [Firmware](https://github.com/ColdCare1023/IoT)

### También en la cuadra

- **FUNDIGSAC**: sitio para una empresa peruana de válvulas, tapas y tuberías de hierro dúctil, con catálogo por categoría y sector, especificaciones técnicas y pedido de cotización. **Mi parte:** todo el código, incluidos la API y el panel del personal, que por ahora solo corren en local. Es una vista previa: el sitio oficial todavía es otro. Next.js, React, Java y Spring Boot · [fundigsac-web.vercel.app](https://fundigsac-web.vercel.app/)
- **Collectioneer**, en equipo y otra vez con Brenda: app para coleccionistas en la que identificas una pieza con una foto, la publicas y la pones en subasta. **Mi parte:** la mayor parte de la app y la primera versión del reconocimiento por foto; el backend en Spring Boot lo lleva sobre todo Brenda. Flutter y Dart · [Versión web, con datos de ejemplo](https://collectionner-agile.github.io/Mobile/) · [Código de la app](https://github.com/Collectionner-Agile/Mobile)
- **DMEY Industrial**: sitio de una empresa peruana de válvulas, tuberías y soldadura, con casi 80 fichas de producto, cada una con su PDF en español e inglés, catálogo por material y formulario de cotización. React, Vite y GSAP · [dmeyindustrial.com](https://dmeyindustrial.com/)
- **PromptForge**: reescribe tu prompt, la instrucción que le das a una IA, a la medida de Claude, GPT o Gemini; antes busca en la web la guía oficial del modelo que elijas. Next.js y la API de Claude · [Abrir PromptForge](https://promptforge-omega-flame.vercel.app/) · [Código](https://github.com/Proyectos-AI/Dashbaord-Prompts)

A la vuelta está **ParkingNow**, un proyecto de curso en equipo para encontrar y reservar estacionamiento: hice la mayor parte de sus dos apps, la de conductores en [Kotlin](https://github.com/G3-UPC-CC238-346-ParkingNow/Kotlin-Mobile) y la de dueños en [Flutter](https://github.com/G3-UPC-CC238-346-ParkingNow/Flutter). También [devlinks](https://github.com/Diego2005z/devlinks), una lista de casi mil enlaces para desarrolladores en 21 categorías.

## Herramientas y dónde las usé

- **Frontend:** React, TypeScript, Next.js, Angular, Tailwind CSS y Three.js. En ColdCare, FUNDIGSAC, PromptForge, [HormonalCare](https://github.com/Grupo-Diseno-los-hormonales/experimentos-hormonal-care-web-frontend) y [el código de mi portafolio](https://github.com/Proyectos-AI/Portafolio-Diego).
- **Móvil:** Flutter, y Kotlin con Jetpack Compose. En Collectioneer y ParkingNow.
- **Backend:** Java con Spring Boot, Python con FastAPI, PostgreSQL y Docker. En FUNDIGSAC y ColdCare.
- **IoT:** C++, ESP32 y MQTT sobre TLS. En ColdCare.
- **IA:** API de Claude, API de Gemini y scikit-learn. En PromptForge, Collectioneer y ColdCare.
- **Pruebas:** pytest, JUnit, Vitest, Playwright y GitHub Actions. En ColdCare y FUNDIGSAC.

## Certificaciones

Analista de Ciberseguridad (IBM) · Scrum Fundamentals (SCRUMstudy) · Introduction to MongoDB (MongoDB) · Data Science (Cisco)

## ¡Esquina baja!

Así se pide bajar de la combi en Lima. Si llegaste hasta aquí y quieres conversar, escríbeme por [LinkedIn](https://www.linkedin.com/in/diegosoto1005/) o a [mi correo](mailto:diegosotoquispe9876@gmail.com).

<sub>La portada se redibuja sola cada noche con mi calendario público de contribuciones. La hacen [estos scripts](scripts), sin dependencias ni servicios externos.</sub>

</div>
