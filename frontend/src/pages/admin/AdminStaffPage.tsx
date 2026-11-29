import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { unitsService } from '../../services/units.service';
import { User, Unit, UserRole } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import { Alert } from '../../components/Alert';
import { Users, Shield, UserPlus, Edit } from 'lucide-react';

export const AdminStaffPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  // Role Edit Modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<string>('CUSTOMER');
  const [updating, setUpdating] = useState(false);

  // Provision Staff Modal
  const [provisionModalOpen, setProvisionModalOpen] = useState(false);
  const [staffNumber, setStaffNumber] = useState('');
  const [designation, setDesignation] = useState('');
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [provisionLoading, setProvisionLoading] = useState(false);

  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const [uRes, unitRes] = await Promise.all([
        adminService.getUsers({ limit: 100 }),
        unitsService.getAll(),
      ]);
      if (uRes.success && uRes.data) setUsers(uRes.data);
      if (unitRes.success && unitRes.data) setUnits(unitRes.data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setUpdating(true);
    setAlertError(null);
    try {
      const res = await adminService.updateUserRole(selectedUser.id, { role: newRole });
      if (res.success) {
        setAlertSuccess(`Role updated to ${newRole} for ${selectedUser.fullName}.`);
        setRoleModalOpen(false);
        fetchUsers();
      }
    } catch (err: any) {
      setAlertError(err.response?.data?.message || 'Failed to update user role.');
    } finally {
      setUpdating(false);
    }
  };

  const handleProvisionStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || selectedUnitIds.length === 0) return;
    setProvisionLoading(true);
    setAlertError(null);
    try {
      const res = await adminService.provisionStaff({
        userId: selectedUser.id,
        staffNumber,
        designation,
        assignedUnitIds: selectedUnitIds,
      });
      if (res.success) {
        setAlertSuccess(`Staff profile provisioned for ${selectedUser.fullName}.`);
        setProvisionModalOpen(false);
        setStaffNumber('');
        setDesignation('');
        setSelectedUnitIds([]);
        fetchUsers();
      }
    } catch (err: any) {
      setAlertError(err.response?.data?.message || 'Failed to provision staff.');
    } finally {
      setProvisionLoading(false);
    }
  };

  const toggleUnitSelection = (unitId: string) => {
    setSelectedUnitIds(prev =>
      prev.includes(unitId) ? prev.filter(id => id !== unitId) : [...prev, unitId]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Staff & Access Control Management
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Role-based permissions, business unit assignments, and staff profiles.
        </p>
      </div>

      {alertSuccess && <Alert type="success">{alertSuccess}</Alert>}
      {alertError && <Alert type="error">{alertError}</Alert>}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading access control records..." />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email / Phone</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Staff Assignments</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 block">{u.fullName}</span>
                    <span className="text-[11px] text-slate-400">
                      Registered {formatDateTime(u.createdAt)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-slate-800 block">{u.email}</span>
                    <span className="text-[11px] text-slate-400">{u.phoneNumber}</span>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="gold" size="sm">
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    {u.staffProfile ? (
                      <div>
                        <span className="font-medium text-slate-800 block">
                          {u.staffProfile.designation} ({u.staffProfile.staffNumber})
                        </span>
                        <div className="flex gap-1 flex-wrap mt-0.5">
                          {u.staffProfile.unitAssignments?.map(a => (
                            <Badge key={a.id} variant="default" size="sm">
                              {a.unit?.name || a.unitId}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">None (Customer Profile)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(u);
                        setNewRole(u.role);
                        setRoleModalOpen(true);
                      }}
                    >
                      Role
                    </Button>
                    {!u.staffProfile && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedUser(u);
                          setProvisionModalOpen(true);
                        }}
                      >
                        Provision Staff
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Role Update Modal */}
      <Modal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={`Change Role: ${selectedUser?.fullName}`}
      >
        <form onSubmit={handleUpdateRole} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Select Security Role *</label>
            <select
              value={newRole}
              onChange={e => setNewRole(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white"
            >
              <option value="CUSTOMER">Customer</option>
              <option value="PRODUCTION_STAFF">Production Staff</option>
              <option value="UNIT_MANAGER">Unit Manager</option>
              <option value="SALES_MANAGER">Sales Manager</option>
              <option value="FINANCE_OFFICER">Finance Officer</option>
              <option value="CUSTOMER_SUPPORT">Customer Support</option>
              <option value="CENTER_ADMIN">Center Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRoleModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={updating}>
              Update Role
            </Button>
          </div>
        </form>
      </Modal>

      {/* Provision Staff Modal */}
      <Modal
        isOpen={provisionModalOpen}
        onClose={() => setProvisionModalOpen(false)}
        title={`Provision Staff: ${selectedUser?.fullName}`}
      >
        <form onSubmit={handleProvisionStaff} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Staff Number *</label>
              <input
                type="text"
                required
                value={staffNumber}
                onChange={e => setStaffNumber(e.target.value)}
                placeholder="e.g. FUDMA/EDC/STF/004"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Designation / Title *</label>
              <input
                type="text"
                required
                value={designation}
                onChange={e => setDesignation(e.target.value)}
                placeholder="e.g. Master Tailor / Head Baker"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Assign to EDC Business Unit(s) *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {units.map(u => (
                <label
                  key={u.id}
                  className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 cursor-pointer text-xs"
                >
                  <input
                    type="checkbox"
                    checked={selectedUnitIds.includes(u.id)}
                    onChange={() => toggleUnitSelection(u.id)}
                    className="rounded text-fudma-green-700"
                  />
                  <span>{u.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setProvisionModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={provisionLoading}
              disabled={selectedUnitIds.length === 0}
            >
              Create Staff Profile
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

