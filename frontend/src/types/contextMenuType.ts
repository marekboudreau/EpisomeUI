export interface Option{
    label: string;
    action: () => void | boolean | Promise<void | boolean>;
    isError?: boolean;
}