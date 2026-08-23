/**
 * @local/dsh-add-image-button — persistent host half (intentionally minimal).
 *
 * The whole feature lives in the browser half (client.js): a file-picker
 * trigger in the composer tool row (conversation.input.left) that admits
 * images through the official conversation draft-attachment pipeline
 * (createDraftImages -> inputActions.addImages). No custom Host service is
 * needed, so this half exists only so the composition row loads as a valid
 * plugin entry (the client-modules scan keys on loader entries by name).
 */
export default {
  apply() {
    // Nothing to do on the Host side by design.
  },
}
