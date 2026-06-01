import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const HLS = {
  mux: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
  bbb: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
  bipbop:
    "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8",
  tos: "https://test-streams.mux.dev/pts_shift/master.m3u8",
};

const poster = (s) => `https://picsum.photos/seed/${s}/480/720`;
const backdrop = (s) => `https://picsum.photos/seed/${s}/1280/720`;
const logo = (s) => `https://picsum.photos/seed/${s}/200/200`;

async function main() {
  // --- Admin user ---
  const adminEmail = "admin@qpcsr.tv";
  const adminPass = "admin123";
  const passwordHash = await bcrypt.hash(adminPass, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", passwordHash },
    create: {
      name: "Administrador",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      subscription: { create: { status: "ACTIVE" } },
    },
  });

  // --- Demo free user ---
  await prisma.user.upsert({
    where: { email: "user@qpcsr.tv" },
    update: {},
    create: {
      name: "Usuário Grátis",
      email: "user@qpcsr.tv",
      passwordHash: await bcrypt.hash("user123", 10),
      role: "USER",
      subscription: { create: { status: "INACTIVE" } },
    },
  });

  // --- Channels (live) ---
  await prisma.channel.deleteMany();
  const channels = [
    { name: "QPCSR News 24h", category: "Notícias", streamUrl: HLS.mux, description: "Cobertura ao vivo o dia todo." },
    { name: "Cine Premiere", category: "Filmes", streamUrl: HLS.bipbop, description: "Os melhores filmes, sempre no ar." },
    { name: "Esporte Total", category: "Esportes", streamUrl: HLS.tos, description: "Jogos e análises ao vivo." },
    { name: "Música QP", category: "Música", streamUrl: HLS.mux, description: "Clipes e shows 24 horas." },
    { name: "Documenta", category: "Documentários", streamUrl: HLS.bipbop, description: "Histórias reais que importam." },
    { name: "Kids Play", category: "Infantil", streamUrl: HLS.tos, description: "Diversão segura para crianças." },
  ];
  for (let i = 0; i < channels.length; i++) {
    await prisma.channel.create({
      data: { ...channels[i], logoUrl: logo("ch" + i), order: i },
    });
  }

  // --- Movies ---
  await prisma.episode.deleteMany();
  await prisma.title.deleteMany();
  const movies = [
    { title: "Horizonte Perdido", genre: "Ficção", year: 2024, rating: 8.4, featured: true },
    { title: "A Última Fronteira", genre: "Aventura", year: 2023, rating: 7.9 },
    { title: "Noite Sem Fim", genre: "Suspense", year: 2022, rating: 7.2 },
    { title: "Cidade de Vidro", genre: "Drama", year: 2024, rating: 8.1 },
    { title: "Velocidade Máxima", genre: "Ação", year: 2023, rating: 6.8 },
    { title: "O Jardim Secreto", genre: "Família", year: 2021, rating: 7.5 },
    { title: "Códigos do Amanhã", genre: "Ficção", year: 2025, rating: 8.7, featured: true },
    { title: "Risos da Vila", genre: "Comédia", year: 2022, rating: 7.0 },
  ];
  for (let i = 0; i < movies.length; i++) {
    const m = movies[i];
    await prisma.title.create({
      data: {
        type: "MOVIE",
        title: m.title,
        description: `${m.title} — um ${m.genre.toLowerCase()} imperdível de ${m.year}.`,
        posterUrl: poster("mv" + i),
        backdropUrl: backdrop("mv" + i),
        year: m.year,
        genre: m.genre,
        rating: m.rating,
        featured: Boolean(m.featured),
        streamUrl: [HLS.bbb, HLS.bipbop, HLS.tos][i % 3],
      },
    });
  }

  // --- Series (with episodes) ---
  const series = [
    { title: "Reinos Partidos", genre: "Fantasia", year: 2024, rating: 9.0, featured: true, seasons: 2, perSeason: 4 },
    { title: "Laboratório 9", genre: "Ficção", year: 2023, rating: 8.3, seasons: 1, perSeason: 6 },
    { title: "Becos da Cidade", genre: "Policial", year: 2022, rating: 8.0, seasons: 2, perSeason: 3 },
    { title: "Estrelas Distantes", genre: "Aventura", year: 2025, rating: 8.6, seasons: 1, perSeason: 5 },
  ];
  for (let i = 0; i < series.length; i++) {
    const s = series[i];
    const created = await prisma.title.create({
      data: {
        type: "SERIES",
        title: s.title,
        description: `${s.title} — série de ${s.genre.toLowerCase()} aclamada pela crítica.`,
        posterUrl: poster("sr" + i),
        backdropUrl: backdrop("sr" + i),
        year: s.year,
        genre: s.genre,
        rating: s.rating,
        featured: Boolean(s.featured),
      },
    });
    for (let season = 1; season <= s.seasons; season++) {
      for (let ep = 1; ep <= s.perSeason; ep++) {
        await prisma.episode.create({
          data: {
            titleId: created.id,
            season,
            number: ep,
            name: `Episódio ${ep}`,
            description: `Temporada ${season}, episódio ${ep}.`,
            streamUrl: [HLS.bbb, HLS.bipbop, HLS.tos][(ep + season) % 3],
            duration: 24 + ep,
          },
        });
      }
    }
  }

  console.log("Seed concluído.");
  console.log("Admin:  admin@qpcsr.tv / admin123");
  console.log("Grátis: user@qpcsr.tv / user123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
