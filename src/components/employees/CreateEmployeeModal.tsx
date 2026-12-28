import { useState, type FormEvent } from "react";
import { Button, ErrorAlert, Input, Modal } from "../ui";
import { apiFetch, ApiError } from "../../lib/api";
import type { AuthUser } from "../../types/auth";

interface CreateEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (employee: AuthUser) => void;
}

export function CreateEmployeeModal({
  open,
  onClose,
  onCreated,
}: CreateEmployeeModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setError(null);
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password) {
      setError("Name, email, and password are required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        user: AuthUser;
      }>("/api/auth/employees", {
        method: "POST",
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      });

      resetForm();
      onCreated(res.user);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create employee.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} title="Add Employee" onClose={handleClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <Input
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ali Khan"
          required
          autoFocus
        />

        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. ali@shop.com"
          required
        />

        <Input
          label="Temporary Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          hint="Share this securely with the employee."
          required
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Create Employee
          </Button>
        </div>
      </form>
    </Modal>
  );
}
