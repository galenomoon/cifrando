-- CreateTable
CREATE TABLE "Lista" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lista_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListaItem" (
    "id" TEXT NOT NULL,
    "listaId" TEXT NOT NULL,
    "cifraId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "ListaItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ListaItem_listaId_cifraId_key" ON "ListaItem"("listaId", "cifraId");

-- AddForeignKey
ALTER TABLE "Lista" ADD CONSTRAINT "Lista_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListaItem" ADD CONSTRAINT "ListaItem_listaId_fkey" FOREIGN KEY ("listaId") REFERENCES "Lista"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListaItem" ADD CONSTRAINT "ListaItem_cifraId_fkey" FOREIGN KEY ("cifraId") REFERENCES "Cifra"("id") ON DELETE CASCADE ON UPDATE CASCADE;
