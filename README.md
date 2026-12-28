# The Jay Group: Refer your friend

Página única con el formulario de referidos, hecha con Next.js.

## Usarla en tu computadora

Requiere Node 22.

```
npm install
npm run dev
```

Abre http://localhost:3000. Si el sitio principal ya usa ese puerto: `npm run dev -- -p 3001`.

## Las páginas

| Dirección | Qué muestra | Asunto del correo |
|---|---|---|
| `/` | $1,000 gift card y +$200 | `[$1,000 gift card] New referral: …` |
| `/refer2` | $500 gift card y +$200 | `[$500 gift card] New referral: …` |
| `/refer3` | Solo la cifra: $1,000 | `[$1,000 amount only] New referral: …` |
| `/refer4` | Solo la cifra: $500 | `[$500 amount only] New referral: …` |

Todas comparten diseño y formulario. Los montos están en `src/lib/offers.ts`.

## A dónde llegan los referidos

Cada envío llega por correo a marketing@jaygroupny.com, a través de Resend.

1. Crea una cuenta en https://resend.com **con el correo marketing@jaygroupny.com**. Mientras el
   dominio no esté verificado, Resend solo entrega al correo dueño de la cuenta.
2. Crea una clave en https://resend.com/api-keys.
3. Copia `.env.example` a `.env.local` y pega la clave en `RESEND_API_KEY`.
4. Reinicia `npm run dev`. Al publicar la página, agrega la misma variable en el hosting.

Para que el correo salga de una dirección propia, verifica jaygroupny.com en Resend y llena
`REFERRALS_FROM`. Sin clave, o si el envío falla, el visitante ve un error con el teléfono de la oficina.

## Ícono e imagen al compartir el link

Están en `src/app`: `favicon.ico`, `icon.png`, `apple-icon.png` y `opengraph-image.png` (1200 × 630).
Al publicar, llena `SITE_URL` con la dirección de la página para que la imagen aparezca en WhatsApp y otros.

## Dónde está cada cosa

- `src/lib/site.ts`: textos generales, teléfono y las palabras que rotan en el titular.
- `src/lib/referral.ts`: campos y reglas de validación (se usan en el navegador y en el servidor).
- `src/lib/deliver-referral.ts`: el correo que se envía.
- `src/components/ReferralPage.tsx`: el contenido de las páginas.
- `src/components/ReferralEnvelope.tsx`: el sobre y el formulario.
- `src/app/globals.css`: colores, letras y animaciones.
