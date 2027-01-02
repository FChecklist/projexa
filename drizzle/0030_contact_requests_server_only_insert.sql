-- Project PRJX | Change CHG-PRJX-20261231-001 | 31 Dec 2026
-- The contact form is saved by the server, which checks and limits it. The rule that let a browser key insert rows
-- directly skipped those checks, so it is removed. NOT applied automatically: run it by hand.
DROP POLICY IF EXISTS anon_insert_contact_requests ON public.contact_requests;
