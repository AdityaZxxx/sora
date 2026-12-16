"use client";

import NumberFlow, { type NumberFlowProps } from "@number-flow/react";

type Props = Omit<NumberFlowProps, "value"> & { value: number };

const AnimatedNumber = ({ value, ...props }: Props) => {
  return <NumberFlow {...props} value={value} />;
};

export default AnimatedNumber;
