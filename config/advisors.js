/* ============================================================
   Contactos de venta — Emblemas 3D
   ------------------------------------------------------------
   Agrega, edita o elimina contactos libremente.
   Esta lista se muestra en la sección de contacto y también la
   usa el chat con IA (modo local y con conexión a la IA) cuando
   alguien pide hablar con un asesor.

   Campos:
   - name:          nombre completo con título (Lic.).
   - office:        true para el contacto de Oficinas (se muestra
                    en el bloque "Oficinas"; el resto son asesores).
   - areas:         zona que atiende, por idioma (es / en).
   - international: true si atiende México y Estados Unidos y habla
                    inglés. En la web se muestra con bandera de México
                    y de Estados Unidos; los demás solo con México.
                    Cuando la página está en inglés —o el visitante
                    escribe en inglés— el chat solo ofrece a estos
                    contactos.
   - phone:         teléfono tal como se muestra en pantalla.
   - whatsapp:      número para el botón de WhatsApp. Escríbelo solo con
                    dígitos y lada de país (ej. 523312155731). Si se omite,
                    el chat usa "phone"; si ninguno tiene dígitos válidos,
                    solo se muestra el correo.
   - email:         correo del contacto.

   Ejemplo:
   { "name": "Lic. Ana Pérez", "areas": { "es": "Nacional", "en": "National" }, "phone": "+52 81 1234 5678", "whatsapp": "528112345678", "email": "ana@emblemas3d.com" }
   ============================================================ */
window.E3D_ADVISORS = [
  {
    "name": "Lic. Jorge Sherman",
    "office": true,
    "areas": { "es": "México y Estados Unidos", "en": "Mexico and United States" },
    "international": true,
    "phone": "+52 33 3464 6485",
    "whatsapp": "523334646485",
    "email": "ventas@emblemas3d.com"
  },
  {
    "name": "Lic. Edgar Sherman",
    "areas": { "es": "Nacional / Internacional", "en": "National / International" },
    "international": true,
    "phone": "+52 98 4168 3083",
    "whatsapp": "529841683083",
    "email": "e.sherman@emblemas3d.com"
  },
  {
    "name": "Lic. Alan Hernández",
    "areas": { "es": "Veracruz", "en": "Veracruz" },
    "international": false,
    "phone": "+52 33 1244 1589",
    "whatsapp": "523312441589",
    "email": "ventas4@emblemas3d.com"
  },
  {
    "name": "Lic. Amparo Esparza",
    "areas": { "es": "Jalisco", "en": "Jalisco" },
    "international": false,
    "phone": "+52 33 2026 1690",
    "whatsapp": "523320261690",
    "email": "ventas3@emblemas3d.com"
  },
  {
    "name": "Lic. Norberto Platas",
    "areas": { "es": "Nacional", "en": "National" },
    "international": false,
    "phone": "+52 33 3499 8108",
    "whatsapp": "523334998108",
    "email": "ventas1@emblemas3d.com"
  },
  {
    "name": "Lic. Samuel Palafox",
    "areas": { "es": "Occidente / Internacional", "en": "West / International" },
    "international": true,
    "phone": "+52 44 9806 3508",
    "whatsapp": "524498063508",
    "email": "sales.2@emblemas3d.com"
  },
  {
    "name": "Lic. Alexis Sherman",
    "areas": { "es": "Nacional", "en": "National" },
    "international": false,
    "phone": "+52 33 1396 6905",
    "whatsapp": "523313966905",
    "email": "ventas1@emblemas3d.com"
  }
];
