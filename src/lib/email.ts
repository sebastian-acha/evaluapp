import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "re_mock_key");

interface InviteEmailProps {
  to: string;
  evaluadorNombre: string;
  evaluadoNombre: string;
  evaluacionNombre: string;
  link: string;
}

export async function sendInviteEmail({ to, evaluadorNombre, evaluadoNombre, evaluacionNombre, link }: InviteEmailProps) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[MOCK EMAIL] To: ${to} | Asunto: Invitación a ${evaluacionNombre} | Link: ${link}`);
    return { success: true, mock: true };
  }

  try {
    const data = await resend.emails.send({
      from: "EduHive <no-reply@eduhive.cl>",
      to: [to],
      subject: `Nueva Evaluación de Desempeño: ${evaluacionNombre}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-w: 600px; margin: 0 auto; border: 1px solid #eaeaea; border-radius: 8px;">
          <h2 style="color: #333;">Hola ${evaluadorNombre},</h2>
          <p style="color: #555; font-size: 16px;">
            Has sido asignado para evaluar a <strong>${evaluadoNombre}</strong> en el proceso: <em>${evaluacionNombre}</em>.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${link}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
              Comenzar Evaluación
            </a>
          </div>
          <p style="color: #777; font-size: 14px; margin-top: 30px;">
            Si el botón no funciona, copia y pega este enlace en tu navegador:<br/>
            <a href="${link}">${link}</a>
          </p>
          <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
          <p style="color: #aaa; font-size: 12px; text-align: center;">
            Este es un correo automático de EduHive.
          </p>
        </div>
      `,
    });

    return { success: true, data };
  } catch (error) {
    console.error("Error enviando email:", error);
    return { success: false, error };
  }
}
