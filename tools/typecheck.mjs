/** The types of src/contracts.js, in every file that names it. Run: npm run typecheck */
import ts from 'typescript';
import { typecheckCli } from 'pips-engine/check/typecheck.mjs';

typecheckCli({ root: new URL('..', import.meta.url), ts });
