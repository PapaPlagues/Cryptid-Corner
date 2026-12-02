import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

type ModalProps = {
  open: boolean;
  closeModal: () => void;
  title: string;
  children: ReactNode;
};

const Modal = ({ open, closeModal, title, children }: ModalProps) => {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && closeModal()}>
      <DialogContent className="border-2 border-primary bg-panel sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
};

export { Modal };
