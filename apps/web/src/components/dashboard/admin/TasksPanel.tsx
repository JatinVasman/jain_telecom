'use client';

import React, { useState } from 'react';
import {
  AdminTaskItem,
  AdminTechnicianOption,
  INDIAN_MOBILE_ERROR,
  TechnicianTaskStatus,
  TechnicianTaskType,
  normalizeIndianMobile,
} from '@rental-platform/types';
import { DashboardModal } from '../DashboardModal';
import {
  FilterPills,
  PanelHeader,
  PhoneLink,
  StatusBadge,
  formatDateTime,
  humanize,
} from './portal-ui';

const STATUSES = [
  TechnicianTaskStatus.ASSIGNED,
  TechnicianTaskStatus.ACCEPTED,
  TechnicianTaskStatus.IN_PROGRESS,
  TechnicianTaskStatus.ON_HOLD,
  TechnicianTaskStatus.COMPLETED,
  TechnicianTaskStatus.CANCELLED,
] as const;
const TASK_TYPES = Object.values(TechnicianTaskType);
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
type Priority = (typeof PRIORITIES)[number];

const TONE: Record<TechnicianTaskStatus, 'info' | 'warning' | 'success' | 'danger' | 'neutral'> = {
  ASSIGNED: 'warning',
  ACCEPTED: 'info',
  IN_PROGRESS: 'info',
  ON_HOLD: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
};

export interface NewTask {
  taskType: TechnicianTaskType;
  priority: Priority;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  productName: string;
  productSerial?: string;
  scheduledAt: string;
  instructions: string;
  technicianId?: string;
}

export interface TaskChanges {
  technicianId?: string | null;
  status?: TechnicianTaskStatus.ASSIGNED | TechnicianTaskStatus.CANCELLED;
}

interface TasksPanelProps {
  tasks: AdminTaskItem[];
  technicians: AdminTechnicianOption[];
  canManage: boolean;
  onCreate: (task: NewTask) => Promise<void>;
  onUpdate: (id: string, changes: TaskChanges) => Promise<void>;
}

const emptyForm = {
  taskType: TechnicianTaskType.INSTALLATION,
  priority: 'MEDIUM' as Priority,
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  productName: '',
  productSerial: '',
  scheduledAt: '',
  instructions: '',
  technicianId: '',
};

export const TasksPanel: React.FC<TasksPanelProps> = ({ tasks, technicians, canManage, onCreate, onUpdate }) => {
  const [filter, setFilter] = useState<TechnicianTaskStatus | 'ALL'>('ALL');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = tasks.filter((t) => filter === 'ALL' || t.status === filter);
  const set = (field: keyof typeof emptyForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const customerPhone = normalizeIndianMobile(form.customerPhone);
    if (!customerPhone) return setFormError(`Site contact: ${INDIAN_MOBILE_ERROR}`);
    if (!form.scheduledAt) return setFormError('Choose when the visit is scheduled.');

    setBusyId('new');
    try {
      await onCreate({
        taskType: form.taskType,
        priority: form.priority,
        customerName: form.customerName.trim(),
        customerPhone,
        customerAddress: form.customerAddress.trim(),
        productName: form.productName.trim(),
        productSerial: form.productSerial.trim() || undefined,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        instructions: form.instructions.trim(),
        technicianId: form.technicianId || undefined,
      });
      setCreating(false);
      setForm(emptyForm);
    } catch (err: unknown) {
      setFormError((err as Error)?.message || 'The task could not be created.');
    } finally {
      setBusyId(null);
    }
  };

  const update = async (id: string, changes: TaskChanges) => {
    setBusyId(id);
    try {
      await onUpdate(id, changes);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-label="Field tasks">
      <PanelHeader
        title="Field Tasks"
        description="Installations, deliveries, pickups and inspections. Assign each one to an approved field technician."
        action={
          canManage && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
              + New task
            </button>
          )
        }
      />
      {canManage && technicians.length === 0 && (
        <p className="portal-note">
          No approved field technicians yet. Approve one under Users &amp; Accounts before assigning tasks.
        </p>
      )}
      <FilterPills
        label="Filter tasks by status"
        options={STATUSES}
        value={filter}
        onChange={setFilter}
        counts={(s) => (s === 'ALL' ? tasks.length : tasks.filter((t) => t.status === s).length)}
      />

      {visible.length === 0 ? (
        <p className="enquiry-empty">No tasks here.</p>
      ) : (
        <ul className="enquiry-list">
          {visible.map((t) => {
            const closed = t.status === TechnicianTaskStatus.COMPLETED || t.status === TechnicianTaskStatus.CANCELLED;
            return (
              <li key={t.id} className="enquiry-card">
                <div className="enquiry-card-head">
                  <div>
                    <h3>
                      {humanize(t.taskType)}: {t.productName}
                    </h3>
                    <p>
                      {t.taskId} · scheduled {formatDateTime(t.scheduledAt)} · {humanize(t.priority)} priority
                    </p>
                  </div>
                  <StatusBadge label={humanize(t.status)} tone={TONE[t.status]} />
                </div>

                <p className="enquiry-message">{t.instructions}</p>

                <dl className="enquiry-details">
                  <div>
                    <dt>Site contact</dt>
                    <dd>
                      {t.customerName} · <PhoneLink phone={t.customerPhone} />
                    </dd>
                  </div>
                  <div>
                    <dt>Address</dt>
                    <dd>{t.customerAddress}</dd>
                  </div>
                  {t.productSerial && (
                    <div>
                      <dt>Serial</dt>
                      <dd>{t.productSerial}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Technician</dt>
                    <dd>{t.technicianName ? `${t.technicianName} (${t.technicianEmail})` : 'Not assigned'}</dd>
                  </div>
                  {t.serviceNotes && (
                    <div>
                      <dt>Service notes</dt>
                      <dd>{t.serviceNotes}</dd>
                    </div>
                  )}
                  {t.damageReported && (
                    <div>
                      <dt>Damage reported</dt>
                      <dd>{t.damageNotes || 'Yes'}</dd>
                    </div>
                  )}
                  {[...t.beforeServiceImages, ...t.afterServiceImages].length > 0 && (
                    <div>
                      <dt>Photos</dt>
                      <dd>
                        {t.beforeServiceImages.map((src, i) => (
                          <a key={src} href={src} target="_blank" rel="noopener noreferrer nofollow">
                            Before {i + 1}{' '}
                          </a>
                        ))}
                        {t.afterServiceImages.map((src, i) => (
                          <a key={src} href={src} target="_blank" rel="noopener noreferrer nofollow">
                            After {i + 1}{' '}
                          </a>
                        ))}
                      </dd>
                    </div>
                  )}
                  {t.completedAt && (
                    <div>
                      <dt>Completed</dt>
                      <dd>{formatDateTime(t.completedAt)}</dd>
                    </div>
                  )}
                </dl>

                {canManage && t.status !== TechnicianTaskStatus.COMPLETED && (
                  <div className="portal-actions">
                    {!closed && (
                      <label className="portal-field portal-inline">
                        <span>Assign to</span>
                        <select
                          className="form-input"
                          value={t.technicianId ?? ''}
                          disabled={busyId === t.id}
                          onChange={(e) => update(t.id, { technicianId: e.target.value || null })}
                        >
                          <option value="">Not assigned</option>
                          {technicians.map((tech) => (
                            <option key={tech.id} value={tech.id}>
                              {tech.name} ({tech.email})
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {t.status === TechnicianTaskStatus.CANCELLED ? (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busyId === t.id}
                        onClick={() => update(t.id, { status: TechnicianTaskStatus.ASSIGNED })}
                      >
                        Reopen
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busyId === t.id}
                        onClick={() => {
                          if (window.confirm(`Cancel task ${t.taskId}?`)) {
                            update(t.id, { status: TechnicianTaskStatus.CANCELLED });
                          }
                        }}
                      >
                        Cancel task
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <DashboardModal isOpen={creating} onClose={() => setCreating(false)} title="New field task" maxWidth="640px">
        <form onSubmit={submit} className="portal-form-grid">
          <label className="portal-field">
            <span>Type *</span>
            <select className="form-input" value={form.taskType} onChange={set('taskType')}>
              {TASK_TYPES.map((type) => (
                <option key={type} value={type}>
                  {humanize(type)}
                </option>
              ))}
            </select>
          </label>
          <label className="portal-field">
            <span>Priority *</span>
            <select className="form-input" value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {humanize(p)}
                </option>
              ))}
            </select>
          </label>
          <label className="portal-field">
            <span>Site contact name *</span>
            <input className="form-input" required maxLength={150} value={form.customerName} onChange={set('customerName')} />
          </label>
          <label className="portal-field">
            <span>Site contact mobile *</span>
            <input
              className="form-input"
              type="tel"
              inputMode="tel"
              required
              maxLength={17}
              placeholder="98765 43210"
              value={form.customerPhone}
              onChange={set('customerPhone')}
            />
          </label>
          <label className="portal-field portal-field-wide">
            <span>Site address *</span>
            <input className="form-input" required maxLength={300} value={form.customerAddress} onChange={set('customerAddress')} />
          </label>
          <label className="portal-field">
            <span>Equipment *</span>
            <input className="form-input" required maxLength={150} value={form.productName} onChange={set('productName')} />
          </label>
          <label className="portal-field">
            <span>Serial number</span>
            <input className="form-input" maxLength={80} value={form.productSerial} onChange={set('productSerial')} />
          </label>
          <label className="portal-field">
            <span>Scheduled for *</span>
            <input
              className="form-input"
              type="datetime-local"
              required
              value={form.scheduledAt}
              onChange={set('scheduledAt')}
            />
          </label>
          <label className="portal-field">
            <span>Technician</span>
            <select className="form-input" value={form.technicianId} onChange={set('technicianId')}>
              <option value="">Assign later</option>
              {technicians.map((tech) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name}
                </option>
              ))}
            </select>
          </label>
          <label className="portal-field portal-field-wide">
            <span>Instructions *</span>
            <textarea
              className="form-input"
              required
              rows={3}
              maxLength={2000}
              value={form.instructions}
              onChange={set('instructions')}
            />
          </label>
          {formError && (
            <p role="alert" className="portal-error portal-field-wide">
              {formError}
            </p>
          )}
          <div className="portal-actions portal-field-wide">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busyId === 'new'}>
              {busyId === 'new' ? 'Creating…' : 'Create task'}
            </button>
          </div>
        </form>
      </DashboardModal>
    </section>
  );
};
