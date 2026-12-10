export type Usertype =
    | 'member'
    | 'admin-publika'
    | 'super-admin'
    | 'admin-HRP'
    | 'admin-fundraising'

export type User = {
    id: number;
    name: string;
    email: string;
    division?: string | null;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    usertype: Usertype
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
