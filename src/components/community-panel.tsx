export default function CommunityPanel() {
  const linkClass = "inline-flex max-w-full break-all min-h-11 items-center rounded-md border border-night-600 px-3 py-2 text-sm text-mist-100 underline underline-offset-4 hover:bg-night-800 focus-visible:outline-2 focus-visible:outline-offset-2";
  return (
    <section aria-label="Participar en Mapa vivo" className="space-y-4 text-sm leading-relaxed text-mist-300">
      <p>Ayúdanos a mantener actualizado el mapa: propone un lugar, una corrección o una idea para conectar iniciativas de Palmitas.</p>
      <p><strong className="text-mist-100">Ricardo Salgado</strong><br />Administrador inicial y facilitador.</p>
      <div className="flex flex-col items-start gap-2">
        <a className={linkClass} href="mailto:ricardosalgadocadena@gmail.com?subject=Mapa%20Palmitas%20%E2%80%94%20participar">Correo: ricardosalgadocadena@gmail.com</a>
        <a className={linkClass} href="https://wa.me/573008711507" target="_blank" rel="noopener noreferrer">WhatsApp: +57 300 871 1507</a>
      </div>
      <p>Indica el lugar o servicio, qué propones y su fuente si la conoces. Puedes compartir un contacto público del lugar o uno que se entregue voluntariamente para publicación.</p>
      <p>No envíes datos privados de otras personas. Si dejas tu contacto para seguimiento, aclara si es privado o si quieres publicarlo como contacto del lugar.</p>
      <p>Estos enlaces abren tu correo o WhatsApp, fuera del mapa. El mapa no guarda ni envía tu mensaje. Ricardo revisará las propuestas antes de incorporarlas; la edición directa todavía no está habilitada.</p>
      <p>También podemos conversar en encuentros ocasionales en campo, sin fecha ni lugar fijos.</p>
    </section>
  );
}
