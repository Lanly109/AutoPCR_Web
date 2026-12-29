import * as React from "react"

import { Group, InputAddon } from "@chakra-ui/react"

export interface InputGroupProps extends React.ComponentProps<typeof Group> {
  startElement?: React.ReactNode
  endElement?: React.ReactNode
}

export const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  function InputGroup(props, ref) {
    const { startElement, endElement, children, ...rest } = props
    return (
      <Group attached ref={ref} {...rest}>
        {startElement && (
          <InputAddon maxW="50%" whiteSpace="normal" overflowWrap="anywhere" h="auto" minH="2.25rem" px={2}>
            {startElement}
          </InputAddon>
        )}
        {children}
        {endElement && <InputAddon>{endElement}</InputAddon>}
      </Group>
    )
  },
)
