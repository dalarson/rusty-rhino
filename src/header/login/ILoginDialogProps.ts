export interface ILoginDialogProps {
    /**
     * Whether the dialog is open or not.
     */
    isOpen: boolean;
    /**
     * A callback to close the dialog.
     * @returns - Nothing.
     */
    onClose: () => void;
    /**
     * A callback function for when a user completes Google sign-in.
     * @param googleCredential - The ID token issued by Google.
     * @returns - Nothing.
     */
    onSubmit: (googleCredential: string) => Promise<void>;
}