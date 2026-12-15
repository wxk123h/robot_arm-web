"""Host-independent CAN mapping tests. No host network or /etc access."""
import copy
from contextlib import redirect_stdout
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

MODULE=Path(__file__).resolve().parents[1]/'can_tools.py'
spec=importlib.util.spec_from_file_location('can_tools',MODULE)
can=importlib.util.module_from_spec(spec);spec.loader.exec_module(can)

class CanToolsTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name);self.sys=self.root/'sys';(self.sys/'class/net').mkdir(parents=True)
        self.links=[];self.commands=[];self.config=self.root/'config/connections.json'
    def add(self,name='can0',port='1-3.2',channel=0,serial='CAN-001',up=False,bitrate=None,type_=280):
        interface=self.sys/'devices/pci0000:00/usb1'/port/(port+':1.0')
        interface.mkdir(parents=True,exist_ok=True)
        usb=interface.parent
        for key,value in [('serial',serial),('idVendor','1d50'),('idProduct','606f')]:
            (usb/key).write_text(value)
        (interface/'bInterfaceNumber').write_text('00')
        driver=self.sys/'bus/usb/drivers/gs_usb';driver.mkdir(parents=True,exist_ok=True)
        if not (interface/'driver').exists():(interface/'driver').symlink_to(driver)
        node=interface/'net'/name;node.mkdir(parents=True)
        (node/'type').write_text(str(type_));(node/'dev_id').write_text(hex(channel));(node/'dev_port').write_text(str(channel));(node/'device').symlink_to(interface)
        (self.sys/'class/net'/name).symlink_to(node)
        self.links.append({'ifname':name,'ifindex':len(self.links)+1,'flags':['UP'] if up else [],
                           'linkinfo':{'info_kind':'can','info_data':{'state':'ERROR-ACTIVE' if up else 'STOPPED','bittiming':{'bitrate':bitrate}}}})
        return node
    def runner(self,args):
        self.commands.append(args)
        if args==['ip','-j','-d','link','show']:return json.dumps(self.links)
        return ''
    def devices(self):return can.inventory(self.sys,self.runner)
    def bind(self,robot='piper',device='can0',name='can_piper',install=False):
        return can.bind_device(self.config,robot,device,name,self.devices(),install,self.runner)
    def test_inventory_only_can_with_physical_identity_and_flags(self):
        self.add();self.add('can1','1-3.3',up=True,bitrate=1000000);self.add('eth0','1-3.4',type_=1)
        devices=self.devices();self.assertEqual([d['interface'] for d in devices],['can0','can1'])
        self.assertFalse(devices[0]['up']);self.assertTrue(devices[1]['up'])
        self.assertEqual(devices[0]['match']['serial'],'CAN-001')
        self.assertEqual(self.commands,[['ip','-j','-d','link','show']])
    def test_list_shows_readable_fields_and_preserves_json_output(self):
        self.add('can2', port='5-1', serial='TEST-002')
        self.add('can7', port='5-2', channel=1, serial='', up=True, bitrate=1000000)
        devices = self.devices()
        devices[1]['bus_state'] = 'BUS-OFF'

        def run_list(*options):
            output = io.StringIO()
            with patch.object(can, 'inventory', return_value=devices), redirect_stdout(output):
                self.assertEqual(can.main(['list', *options]), 0)
            return output.getvalue()

        summary = run_list()
        self.assertIn('接口名：can2\n  状态：未启用（DOWN）\n  比特率：未报告', summary)
        self.assertIn('USB 位置：5-1:1.0\n  适配器序列号：TEST-002', summary)
        self.assertIn('接口名：can7\n  状态：已启用（UP）\n  比特率：1000000 bit/s', summary)
        self.assertIn('总线状态：BUS-OFF', summary)
        self.assertIn('适配器序列号：未报告\n  设备端口：1', summary)
        self.assertNotIn('device_path', summary)
        self.assertEqual(json.loads(run_list('--json')), devices)
    def test_serial_does_not_fall_back_to_usb_hub_identity(self):
        node=self.add();device=(node/'device').resolve();(device.parent/'serial').unlink()
        (device.parent.parent/'serial').write_text('USB-HUB-SERIAL')
        self.assertNotIn('serial',self.devices()[0]['match'])
    def test_bind_only_writes_local_config_and_rule(self):
        self.add();result=self.bind();cfg=can.load_config(self.config)
        self.assertEqual(cfg['robots']['piper']['interface'],'can_piper')
        self.assertEqual(cfg['robots']['nero']['interface'],'')
        self.assertEqual(self.commands,[['ip','-j','-d','link','show']])
        rule=Path(result['rule']).read_text()
        self.assertIn('DEVPATH=="/devices/pci0000:00/usb1/1-3.2/1-3.2:1.0/net/*"',rule)
        self.assertIn('ATTR{dev_id}=="0x0"',rule);self.assertIn('NAME="can_piper"',rule)
        self.assertIn('ATTRS{serial}=="CAN-001"',rule)
        self.assertNotIn('ATTRS{bInterfaceNumber}',rule)
    def test_matches_physical_device_after_enumeration_name_changes(self):
        node=self.add();self.bind();config=can.load_config(self.config)
        device=self.devices()[0];device['interface']='can7'
        result=can.resolve_binding(config,'piper',[device]);self.assertEqual(result['device']['interface'],'can7')
    def test_device_in_different_usb_port_is_not_silently_reused(self):
        self.add();self.bind();old=can.load_config(self.config)
        other=copy.deepcopy(self.devices()[0]);other['match']['device_path']=other['match']['device_path'].replace('1-3.2','1-3.9')
        with self.assertRaises(can.CanError):can.resolve_binding(old,'piper',[other])
    def test_same_port_replacement_serial_must_match(self):
        self.add();self.bind();other=self.devices()[0];other['match']['serial']='OTHER'
        with self.assertRaises(can.CanError):can.resolve_binding(can.load_config(self.config),'piper',[other])
    def test_multi_channel_usb_is_distinguished(self):
        self.add();self.add('can1',channel=1);self.bind();self.bind('nero','can1','can_nero')
        config=can.load_config(self.config)
        self.assertEqual(can.resolve_binding(config,'piper',self.devices())['device']['interface'],'can0')
        self.assertEqual(can.resolve_binding(config,'nero',self.devices())['device']['interface'],'can1')
    def test_ambiguous_identical_channels_are_rejected(self):
        self.add();self.add('can1')
        with self.assertRaises(can.CanError):self.bind()
        self.assertFalse(self.config.exists())
    def test_same_physical_device_cannot_bind_two_robots(self):
        self.add();self.bind()
        with self.assertRaises(can.CanError):self.bind('nero','can0','can_nero')
        self.assertEqual(can.load_config(self.config)['robots']['nero']['interface'],'')
    def test_name_cannot_be_reused_for_other_robot(self):
        self.add();self.add('can1','1-3.3');self.bind()
        with self.assertRaises(can.CanError):self.bind('nero','can1','can_piper')
    def test_non_can_interface_is_rejected(self):
        self.add('eth0',type_=1)
        with self.assertRaises(can.CanError):self.bind(device='eth0')
    def test_virtual_can_without_physical_identity_is_rejected(self):
        device={'interface':'vcan0','match':{},'up':False,'bitrate':None}
        with self.assertRaises(can.CanError):can.bind_device(self.config,'piper','vcan0','can_piper',[device])
    def test_dry_run_only_outputs_targeted_commands(self):
        self.add();self.add('can1','1-3.3',up=True,bitrate=500000);self.bind();self.commands.clear()
        result=can.activate(self.config,'piper',False,self.devices(),self.runner)
        self.assertEqual(result['commands'],[['ip','link','set','dev','can0','name','can_piper'],['ip','link','set','dev','can_piper','type','can','bitrate','1000000'],['ip','link','set','dev','can_piper','up']])
        self.assertEqual(self.commands,[['ip','-j','-d','link','show']])
    def test_apply_modifies_only_the_bound_down_interface(self):
        self.add();self.bind();self.commands.clear()
        devices=self.devices();self.commands.clear()
        can.activate(self.config,'piper',True,devices,self.runner)
        flattened=[part for cmd in self.commands for part in cmd]
        self.assertNotIn('down',flattened);self.assertNotIn('can1',flattened)
        self.assertEqual(len(self.commands),3)
    def test_up_wrong_name_or_speed_is_never_interrupted(self):
        self.add(up=True,bitrate=500000);self.bind();self.commands.clear()
        with self.assertRaises(can.CanError):can.activate(self.config,'piper',True,self.devices(),self.runner)
        self.assertEqual(self.commands,[['ip','-j','-d','link','show']])
    def test_up_matching_interface_is_idempotent(self):
        self.add('can_piper',up=True,bitrate=1000000);self.bind(device='can_piper');self.commands.clear()
        result=can.activate(self.config,'piper',True,self.devices(),self.runner)
        self.assertEqual(result['commands'],[])
    def test_check_detects_missing_or_down_or_wrong_bitrate(self):
        self.add();self.bind();result=can.check_binding(can.load_config(self.config),'piper',self.devices())
        self.assertFalse(result['ok']);self.assertEqual(len(result['issues']),4)
        with self.assertRaises(can.CanError):can.resolve_binding(can.load_config(self.config),'piper',[])
    def test_check_detects_bus_off(self):
        self.add('can_piper',up=True,bitrate=1000000);self.bind(device='can_piper')
        devices=self.devices();devices[0]['bus_state']='BUS-OFF'
        self.assertFalse(can.check_binding(can.load_config(self.config),'piper',devices)['ok'])
    def test_udev_install_only_with_explicit_flag_and_no_trigger(self):
        self.add();self.bind(install=True)
        calls=[args for args in self.commands if args[0]!='ip']
        self.assertTrue(any('install' in args for args in calls));self.assertTrue(any('udevadm' in args for args in calls))
        self.assertFalse(any('trigger' in args for args in self.commands))
    def test_udev_install_does_not_overwrite_foreign_rule(self):
        self.add();result=self.bind();rule=Path(result['rule']);system=self.root/'etc/rules';system.mkdir(parents=True)
        (system/rule.name).write_text('# other application\n')
        self.commands.clear()
        with self.assertRaises(can.CanError):can.install_rule(rule,'piper',self.runner,system)
        self.assertEqual(self.commands,[])
    def test_udev_install_is_idempotent_for_unchanged_own_rule(self):
        self.add();result=self.bind();rule=Path(result['rule']);system=self.root/'etc/rules';system.mkdir(parents=True)
        (system/rule.name).write_text(rule.read_text());self.commands.clear()
        can.install_rule(rule,'piper',self.runner,system);self.assertEqual(self.commands,[])
    def test_up_bus_off_requires_diagnosis_without_restart(self):
        self.add('can_piper',up=True,bitrate=1000000);self.bind(device='can_piper')
        devices=self.devices();devices[0]['bus_state']='BUS-OFF';self.commands.clear()
        with self.assertRaises(can.CanError):can.activate(self.config,'piper',True,devices,self.runner)
        self.assertEqual(self.commands,[])
    def test_shell_and_rule_injection_names_are_rejected(self):
        self.add()
        for name in ('can0;reboot','$(touch x)','can_piper_long_name','can0\nNAME="eth0"'):
            with self.assertRaises(can.CanError):self.bind(name=name)
    def test_malformed_config_and_invalid_bitrate_fail_before_apply(self):
        self.config.parent.mkdir(parents=True);self.config.write_text('{}')
        with self.assertRaises(can.CanError):can.load_config(self.config)
        data=can.default_config();data['robots']['piper']['bitrate']=500000;self.config.write_text(json.dumps(data))
        with self.assertRaises(can.CanError):can.load_config(self.config)

if __name__=='__main__':unittest.main()
