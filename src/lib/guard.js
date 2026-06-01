import { auth } from "@/auth";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    const err = new Error("Não autenticado");
    err.status = 401;
    throw err;
  }
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    const err = new Error("Acesso restrito");
    err.status = 403;
    throw err;
  }
  return user;
}

export function errorResponse(err) {
  const status = err?.status || 500;
  return Response.json(
    { error: err?.message || "Erro interno" },
    { status }
  );
}
