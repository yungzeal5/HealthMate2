declare type SearchParamProps = {
    params: {[key: string]: string};
    searchParams: {[key: string]: string | string[] | undefined}
};
declare type Gender = "male" | "female" | "other";
declare type Status = "pending" | "scheduled" | "cancelled";

declare interface CreateUserParams {
    password: string;
    name: string;
    email: string;
    phone: string;
}
declare interface User extends CreateUserParams {
    userId: string;
}
declare interface RegisterUserParams extends CreateUserParams {
    userId: string;
    birthDate: string;
    gender: Gender;
    emergencyContactName: string;
    emergencyContactPhone: string;
    privacyConsent: boolean;
}
declare interface CreateAppointmentParams {
    userId: string;
    user: string;
    schedule: Date;
    status: Status;
    reason: string;
    note: string | undefined;
    primaryDoctor: string;
}
declare interface Appointment extends CreateAppointmentParams {
    appointmentId: string;
    userId: string;
    timeZone: string;
    appointment: Appointment;
    type: string;
}
