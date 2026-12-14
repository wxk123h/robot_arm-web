"""A desktop RGB monitor for the native MuJoCo overhead camera."""
import mmap
import os
import struct
import sys
import tkinter as tk


def main(fd, width, height, parent_pid, camera, robot_name):
    size = 8+width*height*3
    with mmap.mmap(fd,size,access=mmap.ACCESS_READ) as frame:
        os.close(fd)
        window = tk.Tk()
        window.title(robot_name+' · MuJoCo '+('腕部 D435' if camera=='wrist' else '俯视')+' RGB')
        window.geometry('+%d+70' % (690 if camera=='wrist' else 35))
        window.resizable(False,False)
        label = tk.Label(window,text='等待 MuJoCo 相机画面')
        label.pack()
        header = f'P6\n{width} {height}\n255\n'.encode('ascii')
        displayed = 0

        def refresh():
            nonlocal displayed
            if os.getppid() != parent_pid:
                window.destroy()
                return
            sequence, = struct.unpack_from('<Q',frame)
            if sequence != displayed and sequence % 2 == 0:
                pixels = frame[8:]
                if struct.unpack_from('<Q',frame)[0] == sequence:
                    image = tk.PhotoImage(data=header+pixels,format='PPM').zoom(2)
                    label.configure(image=image,text='')
                    label.image = image
                    displayed = sequence
            window.after(50,refresh)

        refresh()
        window.update_idletasks()
        print('RGB_READY',flush=True)
        window.mainloop()


if __name__ == '__main__':
    main(*(int(argument) for argument in sys.argv[1:5]),*sys.argv[5:7])
