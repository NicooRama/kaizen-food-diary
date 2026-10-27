import {Text} from "@consus/react-ui";

interface Props {
    type: 'date' | 'time';
    value: string;
    onChange: (value: string) => void;
    label?: string;
    ariaLabel?: string;
    height?: number;
}

/* Fecha y hora con el selector nativo del sistema: en el celular abre la rueda
   de hora, que es lo más rápido para registrar "14:20". */
export const NativeInput = ({type, value, onChange, label, ariaLabel, height = 40}: Props) => {
    const input = (
        <input type={type} value={value} aria-label={label ? undefined : ariaLabel}
               onChange={e => e.target.value && onChange(e.target.value)}
               className={'native-control'} style={{height}}/>
    );
    if (!label) return input;
    return (
        <label className={'flex flex-col gap-[6px]'}>
            <Text size={'xs'} weight={'semiBold'}>{label}</Text>
            {input}
        </label>
    );
};
