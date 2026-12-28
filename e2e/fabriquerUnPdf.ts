/**
 * Un PDF écrit à la main, une ligne de texte et un marquage par page — comme
 * `e2e/fixtures/fabriquer-pdf.mjs` de Pioche MJ. Jamais un PDF acheté dans les essais.
 */
export function fabriquerUnPdf(titres: string[]): Buffer {
    const objets: string[] = [];
    const ajouter = (corps: string) => objets.push(corps);
    const catalogue = ajouter('');
    const arbre = ajouter('');
    const police = ajouter('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const pages = titres.map(titre => {
        const flux = `BT /F1 28 Tf 30 250 Td (${titre}) Tj ET\nBT /F1 9 Tf 30 20 Td (Marquage 0001) Tj ET`;
        const contenu = ajouter(`<< /Length ${flux.length} >>\nstream\n${flux}\nendstream`);
        return ajouter(`<< /Type /Page /Parent ${arbre} 0 R /MediaBox [0 0 200 340] /Resources << /Font << /F1 ${police} 0 R >> >> /Contents ${contenu} 0 R >>`);
    });
    objets[catalogue - 1] = `<< /Type /Catalog /Pages ${arbre} 0 R >>`;
    objets[arbre - 1] = `<< /Type /Pages /Kids [${pages.map(p => `${p} 0 R`).join(' ')}] /Count ${pages.length} >>`;

    let sortie = '%PDF-1.4\n';
    const decalages = objets.map((corps, i) => {
        const debut = sortie.length;
        sortie += `${i + 1} 0 obj\n${corps}\nendobj\n`;
        return debut;
    });
    const xref = sortie.length;
    sortie += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n`;
    for (const d of decalages) sortie += `${String(d).padStart(10, '0')} 00000 n \n`;
    sortie += `trailer\n<< /Size ${objets.length + 1} /Root ${catalogue} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Buffer.from(sortie, 'latin1');
}
