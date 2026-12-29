import { ownerRoute } from '@/server/auth';
import { AppError } from '@/server/errors';
import { objectId } from '@/lib/schemas';

/**
 * A private route that changes data: checks the owner, validates the JSON body
 * and the [id] in the address, and turns errors into readable replies.
 */
export function mutation(schema, handler) {
  return ownerRoute(async (request, context) => {
    try {
      const { id } = (await context?.params) ?? {};
      if (id !== undefined && !objectId.safeParse(id).success) throw new AppError(404, 'Not found.');

      let body;
      if (schema) {
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
        body = parsed.data;
      }

      return Response.json((await handler({ body, id })) ?? { ok: true });
    } catch (error) {
      if (error instanceof AppError) return Response.json({ error: error.message }, { status: error.status });
      console.error(error);
      return Response.json({ error: 'That did not save. Please try again.' }, { status: 500 });
    }
  });
}
