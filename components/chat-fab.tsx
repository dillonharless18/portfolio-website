// TODO - Figure out how to use this component to make the chatbot accessible on any page

// 'use client'

// import { useChat } from '@ai-sdk/react'
// import * as Dialog from '@radix-ui/react-dialog'
// import { MessageCircle, X } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { useRef, useEffect } from 'react'

// export function ChatFab() {
//   const {
//     messages,
//     // input,
//     // handleInputChange,
//     // handleSubmit,
//     // isLoading,
//     // setInput,
//   } = useChat() // ensure /api/chat exists

//   const inputRef = useRef<HTMLInputElement | null>(null)

//   useEffect(() => {
//     // optional: focus input when dialog opens
//     inputRef.current?.focus()
//   }, [messages.length])

//   return (
//     <Dialog.Root>
//       <Dialog.Trigger asChild>
//         <Button
//           size="icon"
//           className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg"
//         >
//           <MessageCircle className="h-6 w-6" />
//           <span className="sr-only">Open chat</span>
//         </Button>
//       </Dialog.Trigger>

//       <Dialog.Portal>
//         <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
//         <Dialog.Content className="fixed bottom-20 right-6 z-50 w-[90vw] max-w-md rounded-lg border bg-background p-4 shadow-2xl">
//           <div className="mb-3 flex items-center justify-between">
//             <Dialog.Title className="text-sm font-medium">
//               Ask my AI about me
//             </Dialog.Title>
//             <Dialog.Close asChild>
//               <Button variant="ghost" size="icon" className="h-8 w-8">
//                 <X className="h-4 w-4" />
//                 <span className="sr-only">Close</span>
//               </Button>
//             </Dialog.Close>
//           </div>

//           <div className="mb-3 max-h-80 overflow-auto space-y-3 pr-1">
//             {messages.map((m) => (
//               <div
//                 key={m.id}
//                 className="rounded-md border p-2 text-sm whitespace-pre-wrap"
//               >
//                 <div className="mb-1 text-[10px] font-semibold uppercase text-muted-foreground">
//                   {m.role}
//                 </div>
//                 {m.parts.map((part, i) =>
//                   part.type === 'text' ? <p key={i}>{part.text}</p> : null
//                 )}
//               </div>
//             ))}
//             {isLoading ? (
//               <div className="text-xs text-muted-foreground">Thinking…</div>
//             ) : null}
//           </div>

//           <form
//             onSubmit={(e) => {
//               e.preventDefault()
//               if (!input.trim() || isLoading) return
//               handleSubmit(e)
//             }}
//             className="flex gap-2"
//           >
//             <input
//               ref={inputRef}
//               className="flex-1 rounded-md border px-3 py-2 text-sm"
//               value={input}
//               placeholder="Ask about Dillon or anything..."
//               onChange={handleInputChange}
//               disabled={isLoading}
//             />
//             <Button type="submit" disabled={isLoading}>
//               Send
//             </Button>
//           </form>
//         </Dialog.Content>
//       </Dialog.Portal>
//     </Dialog.Root>
//   )
// }