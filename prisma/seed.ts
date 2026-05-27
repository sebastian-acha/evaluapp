import prisma from '../src/lib/db'

async function main() {
  const empresa = await prisma.empresa.upsert({
    where: { subdominio: 'demo' },
    update: {},
    create: {
      nombre: 'Empresa Demo',
      subdominio: 'demo',
      colorPrimario: '#2563eb',
    },
  });

  console.log(`Empresa demo creada con ID: ${empresa.id}`);
  console.log('Puedes acceder via http://demo.localhost:3000/admin (o agregando demo.localhost a tu hosts)');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
