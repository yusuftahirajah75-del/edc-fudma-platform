import { prisma } from '../../config/prisma';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../utils/errors';
import { generateAppointmentReference } from '../../utils/reference';
import { createAppointmentSchema, updateAppointmentStatusSchema } from './appointments.schema';
import { z } from 'zod';
import { AuthenticatedUser } from '../../middleware/auth';
import { UserRole, AppointmentStatus } from '@prisma/client';

export class AppointmentsService {
  static async createAppointment(user: AuthenticatedUser, data: z.infer<typeof createAppointmentSchema>) {
    const unit = await prisma.unit.findUnique({ where: { id: data.unitId } });
    if (!unit || !unit.isActive) {
      throw new NotFoundError('Business unit not found.');
    }

    if (!unit.supportsAppointments) {
      throw new BadRequestError(`Appointments are not enabled for ${unit.name}.`);
    }

    const scheduledDate = new Date(data.scheduledAt);
    if (scheduledDate < new Date()) {
      throw new BadRequestError('Appointment cannot be booked in the past.');
    }

    const reference = generateAppointmentReference();

    const appointment = await prisma.appointment.create({
      data: {
        reference,
        customerId: user.id,
        unitId: data.unitId,
        serviceType: data.serviceType,
        scheduledAt: scheduledDate,
        durationMinutes: data.durationMinutes,
        notes: data.notes,
        status: AppointmentStatus.PENDING
      },
      include: {
        unit: { select: { id: true, name: true, code: true, locationDetails: true } },
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } }
      }
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Appointment Request Submitted',
        message: `Your appointment request (${reference}) for ${unit.name} on ${scheduledDate.toLocaleDateString()} has been scheduled.`,
        type: 'APPOINTMENT',
        link: `/customer/appointments/${appointment.id}`
      }
    });

    return appointment;
  }

  static async getAppointments(user: AuthenticatedUser, unitId?: string, status?: AppointmentStatus) {
    let where: any = {};

    if (user.role === UserRole.CUSTOMER) {
      where.customerId = user.id;
    } else if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CENTER_ADMIN) {
      if (unitId) where.unitId = unitId;
    } else {
      where.unitId = { in: user.assignedUnitIds };
      if (unitId && user.assignedUnitIds.includes(unitId)) {
        where.unitId = unitId;
      }
    }

    if (status) {
      where.status = status;
    }

    return prisma.appointment.findMany({
      where,
      include: {
        unit: { select: { id: true, name: true, code: true, locationDetails: true } },
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        confirmedBy: { select: { id: true, fullName: true } }
      },
      orderBy: { scheduledAt: 'asc' }
    });
  }

  static async updateAppointmentStatus(
    id: string,
    user: AuthenticatedUser,
    data: z.infer<typeof updateAppointmentStatusSchema>
  ) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { unit: true }
    });

    if (!appointment) {
      throw new NotFoundError('Appointment not found.');
    }

    // Customers can only cancel their own pending appointments
    if (user.role === UserRole.CUSTOMER) {
      if (appointment.customerId !== user.id) {
        throw new ForbiddenError('You can only cancel your own appointments.');
      }
      if (data.status !== AppointmentStatus.CANCELLED) {
        throw new ForbiddenError('Customers may only cancel appointments.');
      }
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: data.status,
        staffNotes: data.staffNotes,
        ...(data.status === AppointmentStatus.CONFIRMED && { confirmedById: user.id })
      },
      include: {
        unit: true,
        customer: true
      }
    });

    await prisma.notification.create({
      data: {
        userId: appointment.customerId,
        title: `Appointment ${data.status}`,
        message: `Your appointment (${appointment.reference}) with ${appointment.unit.name} has been marked as ${data.status}.`,
        type: 'APPOINTMENT',
        link: `/customer/appointments/${appointment.id}`
      }
    });

    return updated;
  }
}

