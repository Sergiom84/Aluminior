ALTER TABLE "presupuestos" ADD COLUMN "copiado_de_id" uuid;
--> statement-breakpoint
ALTER TABLE "presupuestos" ADD CONSTRAINT "presupuestos_copiado_de_id_presupuestos_id_fk" FOREIGN KEY ("copiado_de_id") REFERENCES "public"."presupuestos"("id") ON DELETE set null ON UPDATE no action;
